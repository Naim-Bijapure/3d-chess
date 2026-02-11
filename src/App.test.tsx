import { render, screen } from '@testing-library/react'
import App from './App'

vi.mock('@react-three/fiber', () => {
  return {
    Canvas: () => <div data-testid="mock-canvas" />,
    useFrame: () => undefined,
    useLoader: () => null,
  }
})

describe('App', () => {
  it('renders the chess app shell', () => {
    render(<App />)

    expect(screen.getByRole('heading', { name: /3d p2p chess/i })).toBeInTheDocument()
    expect(screen.getByText(/status:/i)).toBeInTheDocument()
    expect(screen.getByTestId('mock-canvas')).toBeInTheDocument()
  })
})
