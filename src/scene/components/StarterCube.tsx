import { useFrame, useLoader } from '@react-three/fiber'
import { useRef } from 'react'
import { Mesh, TextureLoader } from 'three'

type StarterCubeProps = {
  texturePath: string
}

export function StarterCube({ texturePath }: StarterCubeProps) {
  const meshRef = useRef<Mesh>(null)
  const texture = useLoader(TextureLoader, texturePath)

  useFrame((_state, delta) => {
    if (!meshRef.current) {
      return
    }

    meshRef.current.rotation.x += delta * 0.4
    meshRef.current.rotation.y += delta * 0.6
  })

  return (
    <mesh ref={meshRef} position={[0, 0, 0]}>
      <boxGeometry args={[2, 2, 2]} />
      <meshStandardMaterial map={texture} />
    </mesh>
  )
}
