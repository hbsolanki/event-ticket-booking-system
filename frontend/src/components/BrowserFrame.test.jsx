import { render, screen } from '@testing-library/react'
import BrowserFrame from './BrowserFrame.jsx'

describe('BrowserFrame', () => {
  it('renders screenshot image with alt, dimensions, url bar, and lazy loading by default', () => {
    render(
      <BrowserFrame
        src="/screenshots/01-events-dashboard.png"
        alt="EventHub events dashboard"
        url="eventhub.app/events"
      />,
    )

    expect(screen.getByText('eventhub.app/events')).toBeInTheDocument()
    const img = screen.getByRole('img', { name: 'EventHub events dashboard' })
    expect(img).toHaveAttribute('src', '/screenshots/01-events-dashboard.png')
    expect(img).toHaveAttribute('width', '1100')
    expect(img).toHaveAttribute('height', '688')
    expect(img).toHaveAttribute('loading', 'lazy')
  })

  it('omits loading="lazy" when lazy is false for hero images', () => {
    render(
      <BrowserFrame
        src="/screenshots/01-events-dashboard.png"
        alt="Hero dashboard"
        lazy={false}
      />,
    )

    const img = screen.getByRole('img', { name: 'Hero dashboard' })
    expect(img).not.toHaveAttribute('loading')
  })
})
