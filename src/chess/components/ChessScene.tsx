import { OrbitControls } from '@react-three/drei'
import type { ThreeEvent } from '@react-three/fiber'
import { useMemo } from 'react'
import { allSquares, isLightSquare, squareToWorld } from '../boardMapping'
import type { BoardPiece, Square } from '../types'

type ChessSceneProps = {
  pieces: BoardPiece[]
  selectedSquare: Square | null
  legalTargets: Square[]
  lastMove: { from: Square; to: Square } | null
  onSquareSelect: (square: Square) => void
}

function PieceMesh({ piece }: { piece: BoardPiece }) {
  const [x, , z] = squareToWorld(piece.square)
  const isWhite = piece.color === 'w'
  const materialProps = isWhite
    ? { color: '#f2f2f6', roughness: 0.38, metalness: 0.08 }
    : { color: '#111318', roughness: 0.24, metalness: 0.34 }

  return (
    <group position={[x, 0.23, z]}>
      <mesh castShadow receiveShadow position={[0, 0.035, 0]}>
        <cylinderGeometry args={[0.29, 0.33, 0.07, 36]} />
        <meshStandardMaterial {...materialProps} />
      </mesh>
      <mesh castShadow receiveShadow position={[0, 0.082, 0]}>
        <cylinderGeometry args={[0.21, 0.26, 0.05, 36]} />
        <meshStandardMaterial {...materialProps} />
      </mesh>
      {piece.type === 'p' && (
        <>
          <mesh castShadow receiveShadow position={[0, 0.19, 0]}>
            <cylinderGeometry args={[0.1, 0.145, 0.17, 28]} />
            <meshStandardMaterial {...materialProps} />
          </mesh>
          <mesh castShadow receiveShadow position={[0, 0.31, 0]}>
            <sphereGeometry args={[0.1, 28, 28]} />
            <meshStandardMaterial {...materialProps} />
          </mesh>
        </>
      )}
      {piece.type === 'r' && (
        <>
          <mesh castShadow receiveShadow position={[0, 0.23, 0]}>
            <cylinderGeometry args={[0.15, 0.19, 0.3, 32]} />
            <meshStandardMaterial {...materialProps} />
          </mesh>
          <mesh castShadow receiveShadow position={[0, 0.41, 0]}>
            <cylinderGeometry args={[0.2, 0.2, 0.08, 32]} />
            <meshStandardMaterial {...materialProps} />
          </mesh>
          {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((rotationY) => (
            <mesh key={rotationY} castShadow receiveShadow position={[Math.cos(rotationY) * 0.11, 0.47, Math.sin(rotationY) * 0.11]}>
              <boxGeometry args={[0.07, 0.07, 0.07]} />
              <meshStandardMaterial {...materialProps} />
            </mesh>
          ))}
        </>
      )}
      {piece.type === 'n' && (
        <mesh castShadow receiveShadow position={[0, 0.24, 0]}>
          <cylinderGeometry args={[0.13, 0.17, 0.25, 24]} />
          <meshStandardMaterial {...materialProps} />
        </mesh>
      )}
      {piece.type === 'n' && (
        <mesh castShadow receiveShadow position={[0.03, 0.43, 0]} rotation={[0.28, 0, -0.18]}>
          <coneGeometry args={[0.14, 0.34, 20]} />
          <meshStandardMaterial {...materialProps} />
        </mesh>
      )}
      {piece.type === 'n' && (
        <mesh castShadow receiveShadow position={[0.09, 0.54, 0.03]} rotation={[0.2, 0.1, 0.2]}>
          <sphereGeometry args={[0.045, 16, 16]} />
          <meshStandardMaterial {...materialProps} />
        </mesh>
      )}
      {piece.type === 'b' && (
        <>
          <mesh castShadow receiveShadow position={[0, 0.24, 0]}>
            <cylinderGeometry args={[0.11, 0.18, 0.32, 30]} />
            <meshStandardMaterial {...materialProps} />
          </mesh>
          <mesh castShadow receiveShadow position={[0, 0.44, 0]}>
            <sphereGeometry args={[0.11, 28, 28]} />
            <meshStandardMaterial {...materialProps} />
          </mesh>
          <mesh castShadow receiveShadow position={[0.02, 0.5, 0]} rotation={[0, 0, 0.42]}>
            <boxGeometry args={[0.025, 0.12, 0.04]} />
            <meshStandardMaterial {...materialProps} />
          </mesh>
        </>
      )}
      {piece.type === 'q' && (
        <>
          <mesh castShadow receiveShadow position={[0, 0.25, 0]}>
            <cylinderGeometry args={[0.12, 0.2, 0.34, 34]} />
            <meshStandardMaterial {...materialProps} />
          </mesh>
          <mesh castShadow receiveShadow position={[0, 0.47, 0]}>
            <sphereGeometry args={[0.12, 30, 30]} />
            <meshStandardMaterial {...materialProps} />
          </mesh>
          {[0, (2 * Math.PI) / 3, (4 * Math.PI) / 3].map((rotationY) => (
            <mesh key={rotationY} castShadow receiveShadow position={[Math.cos(rotationY) * 0.11, 0.57, Math.sin(rotationY) * 0.11]}>
              <coneGeometry args={[0.03, 0.1, 12]} />
              <meshStandardMaterial {...materialProps} />
            </mesh>
          ))}
          <mesh castShadow receiveShadow position={[0, 0.62, 0]}>
            <sphereGeometry args={[0.04, 18, 18]} />
            <meshStandardMaterial {...materialProps} />
          </mesh>
        </>
      )}
      {piece.type === 'k' && (
        <>
          <mesh castShadow receiveShadow position={[0, 0.26, 0]}>
            <cylinderGeometry args={[0.13, 0.21, 0.36, 34]} />
            <meshStandardMaterial {...materialProps} />
          </mesh>
          <mesh castShadow receiveShadow position={[0, 0.5, 0]}>
            <sphereGeometry args={[0.105, 24, 24]} />
            <meshStandardMaterial {...materialProps} />
          </mesh>
          <mesh position={[0, 0.64, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.05, 0.16, 0.05]} />
            <meshStandardMaterial {...materialProps} />
          </mesh>
          <mesh position={[0, 0.68, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.14, 0.04, 0.04]} />
            <meshStandardMaterial {...materialProps} />
          </mesh>
        </>
      )}
    </group>
  )
}

export function ChessScene({ pieces, selectedSquare, legalTargets, lastMove, onSquareSelect }: ChessSceneProps) {
  const squares = useMemo(() => allSquares(), [])

  return (
    <>
      <ambientLight intensity={0.35} />
      <directionalLight position={[4, 8, 4]} intensity={1.2} castShadow />
      <spotLight position={[-6, 8, -6]} angle={0.48} intensity={0.42} />
      <pointLight position={[2.5, 2.2, 2.8]} intensity={0.22} color="#f8fafc" />

      <group position={[0, -0.2, 0]}>
        <mesh receiveShadow position={[0, -0.12, 0]}>
          <boxGeometry args={[8.6, 0.14, 8.6]} />
          <meshStandardMaterial color="#121212" roughness={0.85} />
        </mesh>

        {squares.map((square) => {
          const [x, , z] = squareToWorld(square)
          const isLegalTarget = legalTargets.includes(square)
          const isSelected = selectedSquare === square
          const isLastMoveSquare = lastMove?.from === square || lastMove?.to === square
          const color = isLegalTarget ? '#fde68a' : isLightSquare(square) ? '#f8fafc' : '#84cc68'

          return (
            <group key={square} position={[x, 0, z]}>
              <mesh
                receiveShadow
                onPointerDown={(event: ThreeEvent<PointerEvent>) => {
                  event.stopPropagation()
                  onSquareSelect(square)
                }}
              >
                <boxGeometry args={[1, 0.08, 1]} />
                <meshStandardMaterial color={color} roughness={0.9} metalness={0.04} />
              </mesh>
              {isSelected && (
                <mesh position={[0, 0.065, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                  <ringGeometry args={[0.18, 0.35, 24]} />
                  <meshStandardMaterial color="#38bdf8" transparent opacity={0.85} depthWrite={false} polygonOffset polygonOffsetFactor={-1} />
                </mesh>
              )}
              {isLastMoveSquare && (
                <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                  <ringGeometry args={[0.36, 0.45, 24]} />
                  <meshStandardMaterial color="#c084fc" transparent opacity={0.7} depthWrite={false} polygonOffset polygonOffsetFactor={-1} />
                </mesh>
              )}
            </group>
          )
        })}

        {pieces.map((piece) => (
          <group
            key={`${piece.square}-${piece.color}-${piece.type}`}
            onPointerDown={(event: ThreeEvent<PointerEvent>) => {
              event.stopPropagation()
              onSquareSelect(piece.square)
            }}
          >
            <PieceMesh piece={piece} />
          </group>
        ))}
      </group>

      <OrbitControls makeDefault enablePan={false} minDistance={8} maxDistance={16} maxPolarAngle={1.45} />
    </>
  )
}
