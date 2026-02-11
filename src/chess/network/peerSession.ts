import Peer, { type DataConnection } from 'peerjs'
import { parsePeerMessage, type PeerMessage } from '../protocol'

type SessionHandlers = {
  onStatus: (status: 'hosting' | 'joining' | 'connected' | 'disconnected' | 'error', ownPeerId?: string, remotePeerId?: string) => void
  onMessage: (message: PeerMessage) => void
  onError: (message: string) => void
}

export type PeerSession = {
  host: () => Promise<string>
  join: (remotePeerId: string) => Promise<string>
  disconnect: () => void
  send: (message: PeerMessage) => void
  getOwnPeerId: () => string
}

export function createPeerSession(handlers: SessionHandlers): PeerSession {
  let peer: Peer | null = null
  let connection: DataConnection | null = null
  let ownPeerId = ''
  let hasResolvedPeerOpen = false
  const pendingMessages: string[] = []

  const parsePayload = (payload: unknown): PeerMessage | null => {
    if (typeof payload === 'string') {
      try {
        const parsed = JSON.parse(payload) as unknown
        return parsePeerMessage(parsed)
      } catch {
        return null
      }
    }

    return parsePeerMessage(payload)
  }

  const bindConnection = (conn: DataConnection) => {
    connection = conn

    const flushPending = () => {
      while (pendingMessages.length > 0 && conn.open) {
        const next = pendingMessages.shift()
        if (!next) {
          break
        }
        conn.send(next)
      }
    }

    conn.on('open', () => {
      handlers.onStatus('connected', ownPeerId, conn.peer)
      flushPending()
    })

    if (conn.open) {
      handlers.onStatus('connected', ownPeerId, conn.peer)
      flushPending()
    }

    conn.on('data', (payload: unknown) => {
      const message = parsePayload(payload)
      if (!message) {
        handlers.onError('Rejected malformed peer payload.')
        return
      }
      handlers.onMessage(message)
    })

    conn.on('close', () => {
      handlers.onStatus('disconnected', ownPeerId, conn.peer)
    })

    conn.on('error', (error) => {
      handlers.onError(`Peer data connection error: ${error.message}`)
    })
  }

  const createBasePeer = () =>
    new Promise<Peer>((resolve, reject) => {
      const nextPeer = new Peer()
      hasResolvedPeerOpen = false

      nextPeer.on('open', (id) => {
        ownPeerId = id
        hasResolvedPeerOpen = true
        resolve(nextPeer)
      })

      nextPeer.on('connection', (conn) => {
        bindConnection(conn)
      })

      nextPeer.on('error', (error) => {
        handlers.onError(`Peer error: ${error.message}`)
        if (!hasResolvedPeerOpen) {
          reject(error)
        }
      })

      nextPeer.on('disconnected', () => {
        handlers.onStatus('disconnected', ownPeerId, connection?.peer ?? '')
      })
    })

  return {
    async host() {
      this.disconnect()
      handlers.onStatus('hosting')

      try {
        peer = await createBasePeer()
        return ownPeerId
      } catch (error) {
        handlers.onError(`Failed to host session: ${(error as Error).message}`)
        throw error
      }
    },

    async join(remotePeerId) {
      this.disconnect()
      handlers.onStatus('joining')

      try {
        peer = await createBasePeer()
        const conn = peer.connect(remotePeerId)
        bindConnection(conn)
        return ownPeerId
      } catch (error) {
        handlers.onError(`Failed to join session: ${(error as Error).message}`)
        throw error
      }
    },

    disconnect() {
      if (connection) {
        connection.close()
        connection = null
      }
      if (peer) {
        peer.destroy()
        peer = null
      }
      if (ownPeerId) {
        handlers.onStatus('disconnected', ownPeerId)
      }
      ownPeerId = ''
      pendingMessages.length = 0
    },

    send(message) {
      const encoded = JSON.stringify(message)

      if (!connection) {
        pendingMessages.push(encoded)
        return
      }

      if (!connection.open) {
        pendingMessages.push(encoded)
        return
      }
      connection.send(encoded)
    },

    getOwnPeerId() {
      return ownPeerId
    },
  }
}
