import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import Brand from "./components/Brand";
import Icon from "./components/Icon";

const features = [
  { icon: "pen", title: "Write it down", text: "A space for your thoughts, big or small. Your words save as you go." },
  { icon: "trend", title: "See the patterns", text: "Look back at your mood and the themes that show up over time." },
  { icon: "chat", title: "Ask your journal", text: "Find your way back to a moment with a question about your entries." },
] as const;

export default async function Home() {
  const { userId } = await auth();

  return (
    <div className="landing">
      <a className="skip-link" href="#content">Skip to content</a>
      <header className="site-header site-width">
        <Brand />
        <nav aria-label="Main navigation">
          <a className="header-guide" href="#how-it-works">How it works</a>
          <Link className="button button-outline" href={userId ? "/journal" : "/sign-in"}>
            {userId ? "My journal" : "Sign in"} <Icon name="arrow" size={16} />
          </Link>
        </nav>
      </header>

      <main id="content" tabIndex={-1} className="site-width">
        <section className="hero">
          <div className="hero-copy">
            <p className="hero-kicker"><span /> YOUR SPACE TO THINK</p>
            <h1>Life moves fast.<br /><em>Make a little space.</em></h1>
            <p className="hero-intro">A journal that helps you capture the day, understand how you feel, and find your way back to what matters.</p>
            <div className="hero-actions">
              <Link className="button button-primary" href={userId ? "/journal" : "/sign-up"}>
                {userId ? "Open my journal" : "Start journaling"} <Icon name="arrow" size={18} />
              </Link>
              <Link className="hero-demo-link" href={userId ? "/journal" : "/sign-in"}>Explore the demo <Icon name="arrow" size={16} /></Link>
            </div>
          </div>

          <figure className="journal-preview">
            <div className="preview-art">
              <div className="preview-window">
                <div className="preview-window-bar"><span className="preview-dots" aria-hidden="true"><i /><i /><i /></span><span>MY JOURNAL</span></div>
                <div className="preview-window-body">
                  <p className="preview-date">SUNDAY, NOVEMBER 8</p>
                  <p className="preview-title">The long way home<span>.</span></p>
                  <p className="preview-writing">I took a different route today. No rush, no headphones. Just a little time to notice where I am.</p>
                  <div className="preview-divider" />
                  <div className="preview-reflection">
                    <span className="preview-spark"><Icon name="sparkle" size={18} /></span>
                    <div><p className="preview-reflection-title">Your reflection</p><p>A moment to slow down and reconnect.</p></div>
                    <span className="preview-mood">Calm</span>
                  </div>
                </div>
              </div>
              <div className="preview-accent" aria-hidden="true"><Icon name="sparkle" size={28} /></div>
            </div>
            <figcaption>Sample entry and AI reflection</figcaption>
          </figure>
        </section>

        <section id="how-it-works" className="feature-section" aria-labelledby="features-heading">
          <div className="feature-heading"><p className="eyebrow">MADE FOR REAL LIFE</p><h2 id="features-heading">A little more clarity, every day.</h2></div>
          <ul className="feature-list">
            {features.map(({ icon, title, text }) => (
              <li key={icon}><span className="feature-icon"><Icon name={icon} /></span><div><h3>{title}</h3><p>{text}</p></div></li>
            ))}
          </ul>
        </section>
      </main>
      <footer className="site-footer site-width">
        <Brand />
        <span>Made by Momen Salama</span>
        <a className="text-link" href="https://github.com/momensalama/fullstack-nextjs-journal-ai-app">Source on GitHub <Icon name="arrow" size={15} /></a>
      </footer>
    </div>
  );
}
