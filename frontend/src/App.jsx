import DashboardOverview from "./components/DashboardOverview";
import PhysicalWellness from "./components/PhysicalWellness";
import MentalWellness from "./components/MentalWellness";
import CycleWellness from "./components/CycleWellness";
import EducationHub from "./components/EducationHub";
import CareCenter from "./components/CareCenter";
import AccountSettings from "./components/AccountSettings";
import Insights from "./components/Insights";

import { useState } from "react";
import {
  Activity, ArrowDown, ArrowRight, BookOpen, CalendarDays,
  Flower2, Heart, HeartPulse, Home, Leaf, Menu, Moon,GraduationCap,
  NotebookPen, Settings, ShieldCheck, Sparkles, Sun, Wind, X
} from "lucide-react";
import "./App.css";
import { useAuth } from "./context/AuthContext";
import Login from "./pages/Login";
import Register from "./pages/Register";
import { LogOut } from "lucide-react";


const sections = [
  { name: "Home", icon: Home },
  { name: "Physical", icon: HeartPulse },
  { name: "Mental", icon: Flower2 },
  { name: "Cycle", icon: CalendarDays },
  { name: "Insights", icon: Activity },
  { name: "Education", icon: GraduationCap },
  { name: "Care", icon: Heart },
];

const moods = [
  { name: "Wonderful", symbol: "☀", note: "Full of light" },
  { name: "Good", symbol: "✿", note: "Feeling balanced" },
  { name: "Okay", symbol: "◌", note: "Taking it slowly" },
  { name: "Low", symbol: "☁", note: "Need a little care" },
  { name: "Anxious", symbol: "〰", note: "Finding my calm" },
];

const rituals = [
  { title: "Move a little", description: "Gentle movement for your body", time: "10 MIN", icon: Activity },
  { title: "Find your quiet", description: "A moment to breathe and reset", time: "5 MIN", icon: Wind },
  { title: "Rest without guilt", description: "Give yourself permission to pause", time: "EVENING", icon: Moon },
];

const pageInfo = {
  Physical: {
    number: "01",
    eyebrow: "THE BODY COLLECTION",
    heading: "Your body is a world worth understanding.",
    description: "Explore your body's rhythms, movement, sleep and everyday care. Not to change who you are, but to understand what you need.",
    image: "https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=1500&q=85",
    topics: ["Cycle & body awareness", "Movement & strength", "Sleep & restoration", "Nutrition & nourishment"],
  },
  Mental: {
    number: "02",
    eyebrow: "THE INNER WORLD",
    heading: "Make room for everything you feel.",
    description: "Your emotions deserve attention, not judgement. Discover gentle practices for reflection, mindfulness and emotional wellbeing.",
    image: "https://images.unsplash.com/photo-1499209974431-9dddcece7f88?auto=format&fit=crop&w=1500&q=85",
    topics: ["Mood journal", "Mindfulness", "Stress & emotional care", "Guided reflections"],
  },
  Insights: {
    number: "03",
    eyebrow: "THE PATTERNS WE NOTICE",
    heading: "Your wellbeing has its own rhythm.",
    description: "Look back at your check-ins and routines. Discover patterns in your own records without reducing your wellbeing to a score.",
    image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1500&q=85",
    topics: ["Mood history", "Energy reflections", "Habit patterns", "Personal progress"],
  },
  Journal: {
    number: "04",
    eyebrow: "PAGES FOR YOURSELF",
    heading: "A place to put your thoughts.",
    description: "Write, reflect and learn. Your journal is a personal space for the things you notice, questions you have and moments you want to remember.",
    image: "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1500&q=85",
    topics: ["Daily reflections", "Wellness reading", "Personal notes", "Guided prompts"],
  },
  Care: {
    number: "05",
    eyebrow: "THE CARE COLLECTION",
    heading: "You deserve support along the way.",
    description: "Explore helpful resources and prepare for conversations with healthcare professionals. Care should feel informed and accessible.",
    image: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1500&q=85",
    topics: ["Find care resources", "Appointment preparation", "Questions to ask", "Personal care notes"],
  },
};

function SideRail({ page, setPage, menuOpen, setMenuOpen, onLogout}) {
  return (
    <>
      {menuOpen && <button className="menu-shade" onClick={() => setMenuOpen(false)} aria-label="Close menu" />}
      <aside className={`side-rail ${menuOpen ? "rail-open" : ""}`}>
        <div className="rail-brand">
          <Flower2 size={27} strokeWidth={1.3} />
          <span>H</span>
        </div>
        <button className="rail-close" onClick={() => setMenuOpen(false)} aria-label="Close navigation"><X /></button>
        <nav className="rail-nav" aria-label="Main navigation">
          {sections.map(({ name, icon: Icon }) => (
            <button
              key={name}
              title={name}
              aria-label={name}
              className={`rail-link ${page === name ? "rail-active" : ""}`}
              onClick={() => { setPage(name); setMenuOpen(false); }}
            >
              <Icon size={19} strokeWidth={1.5} />
              <span>{name}</span>
            </button>
          ))}
        </nav>
        <div className="rail-bottom">
  <button
    className="rail-link"
    title="Settings"
    aria-label="Settings"
    onClick={() => setPage("Settings")}
  >
    <Settings size={18} />
  </button>

  <button
    className="rail-link rail-logout"
    title="Sign out"
    aria-label="Sign out"
    onClick={onLogout}
  >
    <LogOut size={19} />
  </button>

 
</div>
      </aside>
    </>
  );
}

function Masthead({ setMenuOpen }) {
  return (
    <header className="masthead">
      <button className="mast-menu" onClick={() => setMenuOpen(true)} aria-label="Open navigation"><Menu size={21} /></button>
      <div className="mast-brand">herharmony<span>®</span></div>
      <div className="mast-edition">A PERSONAL WELLNESS JOURNAL <i>—</i> for her</div>
      
    </header>
  );
}

function SectionLabel({ children, number }) {
  return (
    <div className="section-label">
      <span>{number}</span>
      <span>{children}</span>
      <span className="label-line" />
    </div>
  );
}

function Hero({ setPage }) {
  return (
    <section className="cover-story">
      <div className="cover-photo" />
      <div className="cover-tint" />
      <div className="cover-copy">
        <div className="cover-kicker"><span /> THE WELLNESS EDITION </div>
        <h1>A world<br />of <em>her</em><br />own.</h1>
        <p>A little more understanding.<br />A little more kindness.<br />A life that feels like yours.</p>
        
      </div>
      <div className="cover-caption">
        <span>THE ART OF FEELING WELL</span>
        <span>A NEW CHAPTER</span>
      </div>
      <div className="cover-vertical">HERHARMONY · BODY / MIND / YOU</div>
    </section>
  );
}

function DailyJournal({ mood, setMood, reflection, setReflection }) {
  const [saved, setSaved] = useState(false);

  return (
    <section className="journal-section" id="daily-journal">
      <div className="journal-heading">
        <SectionLabel number="01">A MOMENT WITH YOURSELF</SectionLabel>
        <h2>How are you<br /><em>feeling today?</em></h2>
        <p>No right answers. No expectations. Just a moment to notice where you are.</p>
      </div>

      <div className="journal-content">
        <div className="mood-area">
          <p className="micro-heading">CHOOSE WHAT FEELS CLOSEST</p>
          <div className="mood-list">
            {moods.map((item, i) => (
              <button
                key={item.name}
                onClick={() => { setMood(item.name); setSaved(false); }}
                className={`mood-row ${mood === item.name ? "mood-selected" : ""}`}
              >
                <span className="mood-index">0{i + 1}</span>
                <span className="mood-symbol">{item.symbol}</span>
                <span className="mood-name">{item.name}</span>
                <span className="mood-note">{item.note}</span>
                <span className="mood-arrow"><ArrowRight size={15} /></span>
              </button>
            ))}
          </div>
          {mood && (
            <div className="mood-feedback">
              <span>YOUR CHECK-IN</span>
              <strong>{mood}</strong>
              <span>Thank you for checking in with yourself.</span>
            </div>
          )}
        </div>

        <div className="reflection-area">
          <div className="reflection-image">
            <div className="reflection-image-caption">A QUIET SPACE TO BEGIN AGAIN.</div>
          </div>
          <label className="micro-heading" htmlFor="reflection">A THOUGHT FOR TODAY</label>
          <textarea
            id="reflection"
            value={reflection}
            onChange={(e) => { setReflection(e.target.value); setSaved(false); }}
            placeholder="What's on your mind? Write a little, or a lot..."
            rows={4}
          />
          <button className="save-reflection" onClick={() => setSaved(true)} disabled={!mood && !reflection.trim()}>
            {saved ? "REFLECTION SAVED ✓" : "SAVE THIS MOMENT"} <ArrowRight size={15} />
          </button>
          {saved && <p className="save-note">Saved in this session. Connect your account to keep it between visits.</p>}
        </div>
      </div>
    </section>
  );
}

function RitualSection() {
  const [done, setDone] = useState([]);

  return (
    <section className="ritual-section">
      <SectionLabel number="02">THE LITTLE THINGS</SectionLabel>
      <div className="ritual-heading">
        <h2>Care is in the<br /><em>everyday details.</em></h2>
        <p>Not a checklist to complete.<br />Just gentle invitations to care for yourself.</p>
      </div>
      <div className="ritual-list">
        {rituals.map((ritual, i) => {
          const Icon = ritual.icon;
          const checked = done.includes(i);
          return (
            <button
              className={`ritual-line ${checked ? "ritual-complete" : ""}`}
              key={ritual.title}
              onClick={() => setDone(old => checked ? old.filter(x => x !== i) : [...old, i])}
            >
              <span className="ritual-number">0{i + 1}</span>
              <span className="ritual-icon"><Icon size={22} strokeWidth={1.4} /></span>
              <span className="ritual-description">
                <strong>{ritual.title}</strong>
                <small>{ritual.description}</small>
              </span>
              <span className="ritual-time">{ritual.time}</span>
              <span className="ritual-toggle">{checked ? "✓" : "+"}</span>
            </button>
          );
        })}
      </div>
      <p className="ritual-footnote">{done.length} OF 3 MOMENTS MARKED · THERE IS NO PERFECT SCORE.</p>
    </section>
  );
}

function BodyMindSpread({ setPage }) {
  return (
    <section className="spread-section">
      <div className="spread-intro">
        <SectionLabel number="03">EXPLORE YOURSELF</SectionLabel>
        <h2>Two worlds.<br /><em>One you.</em></h2>
        <p>Your physical and mental wellbeing are part of the same story. Explore each at your own pace.</p>
      </div>
      <button className="spread-card body-card" onClick={() => setPage("Physical")}>
        <img src="src/assets/physical-wellness.jpeg" alt="Woman practising gentle movement" />
        <span className="spread-card-number">01 / THE BODY</span>
        <span className="spread-card-title">Know your<br /><em>own rhythm.</em></span>
        <span className="spread-card-link">EXPLORE PHYSICAL WELLNESS <ArrowRight size={15} /></span>
      </button>
      <button className="spread-card mind-card" onClick={() => setPage("Mental")}>
        <img src="src/assets/mental-wellness.jpeg" alt="Peaceful quiet moment in natural light" />
        <span className="spread-card-number">02 / THE MIND</span>
        <span className="spread-card-title">Listen to your<br /><em>inner world.</em></span>
        <span className="spread-card-link">EXPLORE MENTAL WELLNESS <ArrowRight size={15} /></span>
      </button>
    </section>
  );
}

function QuoteSpread() {
  return (
    <section className="quote-spread">
      <div className="quote-mark">“</div>
      <blockquote>
        You do not have to earn<br />the right to <em>take care of yourself.</em>
      </blockquote>
      <span>A NOTE TO KEEP CLOSE · HERHARMONY</span>
    </section>
  );
}

function FeaturePage({ page, setPage }) {
  const info = pageInfo[page];
  if (!info) return <div className="feature-page"><h1>Your space, your way.</h1><p>Personal preferences and settings.</p></div>;

  return (
    <div className="feature-page">
      <div className="feature-page-heading">
        <SectionLabel number={info.number}>{info.eyebrow}</SectionLabel>
        <h1>{info.heading}</h1>
        <p>{info.description}</p>
      </div>
      <div className="feature-page-image">
        <img src={info.image} alt="" />
        <span>HERHARMONY / {info.number}</span>
      </div>
      <div className="feature-topics">
        <SectionLabel number="A">EXPLORE THE COLLECTION</SectionLabel>
        {info.topics.map((topic, i) => (
          <button key={topic} className="topic-row" onClick={() => {}}>
            <span>0{i + 1}</span><strong>{topic}</strong><ArrowRight size={17} />
          </button>
        ))}
      </div>
      <button className="back-home" onClick={() => setPage("Home")}> <ArrowDown size={15} /> RETURN TO YOUR WORLD </button>
    </div>
  );
}

function App() {
  const [page, setPage] = useState("Home");
  const [menuOpen, setMenuOpen] = useState(false);
  const [mood, setMood] = useState("");
  const [reflection, setReflection] = useState("");
  const { user, logout } = useAuth();
const [authMode, setAuthMode] = useState("login");



if (!user) {
    return authMode === "login" ? (
      <Login
        onSwitchToRegister={() => setAuthMode("register")}
      />
    ) : (
      <Register
        onSwitchToLogin={() => setAuthMode("login")}
      />
    );
  }
  return (
    <div className="her-app">
      <SideRail page={page}
  setPage={setPage}
  menuOpen={menuOpen}
  setMenuOpen={setMenuOpen}
  onLogout={logout} />
      <main className="publication">
        <Masthead setMenuOpen={setMenuOpen} />
        {page === "Home" ? (
          <>
            <Hero setPage={setPage} />
            <div className="editorial-body">
                <DashboardOverview user={user} />
              <div className="issue-note">
                <span>ISSUE NO. 01</span>
                <span>FOR EVERY VERSION OF YOU</span>
                <span>EST. 2026</span>
              </div>
              <DailyJournal mood={mood} setMood={setMood} reflection={reflection} setReflection={setReflection} />
              <RitualSection />
              <BodyMindSpread setPage={setPage} />
              <QuoteSpread />
              <footer className="publication-footer">
                <div className="footer-brand">herharmony<span>®</span></div>
                <p>A world of her own.</p>
                <div className="footer-bottom">
                  <span>BODY · MIND · YOU</span>
                  <span><ShieldCheck size={13} /> YOUR WELLBEING. YOUR PRIVACY.</span>
                  <span>© HERHARMONY </span>
                </div>
              </footer>
            </div>
          </>
        ) : page === "Physical" ? (
  <PhysicalWellness />
) : page === "Mental" ? (
  <MentalWellness />
) : page === "Cycle" ? (
  <CycleWellness />
) : page === "Education" ? (
  <EducationHub />
) :page === "Care" ? (
  <CareCenter />
) :page === "Settings" ? (
  <AccountSettings />
) :page === "Insights" ? (
  <Insights />
) :
(
          <FeaturePage page={page} setPage={setPage} />
        )}
      </main>
    </div>
  );
}

export default App;
