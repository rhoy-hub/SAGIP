import Hero from '../components/Hero'
import About from '../components/About'
import Programs from '../components/Programs'
import Adopt from '../components/Adopt'
import CTA from '../components/CTA'

export default function Home() {
  return (
    <main>
      <Hero />
      <About />
      <Programs />
      <Adopt limit={4} compact />
      <CTA />
    </main>
  )
}
