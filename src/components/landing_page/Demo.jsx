import { useEffect, useState } from "react";
import "../../LandingPage.css";

const MAX_CONTENT_LENGTH = 250;

const FALLBACK_WORDS = [
  { word: "Goes: Pergi", sentence: "Anna goes to the park." },
  { word: "Under: Di bawah", sentence: "Under the trees." },
  { word: "Bench: Bangku", sentence: "Anna sits on a bench." },
];

const FALLBACK_STORY = {
  level: "Beginner",
  title: "A Day at the Park",
  content:
    "Every Sunday, Anna goes to the park with her little dog, Milo. They walk under the trees and play with a red ball. After playing, Anna sits on a bench and gives Milo some water.",
  slug: "",
  vocab: FALLBACK_WORDS,
};

const speak = (text) => {
  if (!text) return;
  try {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-US";
    u.rate = 0.85;
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  } catch (e) {}
};

const normalizeVocab = (rawVocab) => {
  let list = rawVocab;
  if (typeof list === "string") {
    try {
      list = JSON.parse(list);
    } catch {
      return FALLBACK_WORDS;
    }
  }

  if (!Array.isArray(list) || list.length === 0) {
    return FALLBACK_WORDS;
  }

  return list
    .map((item) => {
      if (typeof item === "string") {
        return { word: item, sentence: item };
      }
      const label = item.meaningId
        ? `${item.word}: ${item.meaningId}`
        : item.word || "";
      const sentence = item.sentence || item.example || item.word || "";
      return { word: label, sentence };
    })
    .filter((item) => item.word || item.sentence);
};

const formatLevel = (level) => {
  if (!level) return "Beginner";
  return level.charAt(0).toUpperCase() + level.slice(1);
};

const truncateContent = (text, maxLength = MAX_CONTENT_LENGTH) => {
  const cleanText = String(text ?? "");
  if (cleanText.length <= maxLength) return cleanText;
  return `${cleanText.slice(0, maxLength).trimEnd()}...`;
};

const smallBtn = { fontSize: 15, padding: "11px 22px" };

const Demo = () => {
  const [story, setStory] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const loadDemoStory = async () => {
      try {
        setLoading(true);
        const res = await fetch("/api/demo_cerita");
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const data = await res.json();
        if (active && data && typeof data === "object") {
          setStory(data);
        }
      } catch (err) {
        console.error("Gagal memuat cerita demo:", err);
        if (active) {
          setStory(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadDemoStory();
    return () => {
      active = false;
    };
  }, []);

  const currentStory = story?.cerita || FALLBACK_STORY;
  const title = currentStory.title || FALLBACK_STORY.title;
  const levelLabel = formatLevel(currentStory.level);
  const rawBodyText =
    currentStory.content ??
    currentStory.body ??
    currentStory.story ??
    FALLBACK_STORY.content;
  const bodyText = truncateContent(rawBodyText, MAX_CONTENT_LENGTH);

  const words = story?.vocab
    ? normalizeVocab(story.vocab ?? story.vocabulary ?? story.words)
    : FALLBACK_WORDS;

  const kata = story?.vocab

  const readHref =
    currentStory.slug && currentStory.level
      ? `/stories/${encodeURIComponent(currentStory.level)}/${encodeURIComponent(currentStory.slug)}`
      : currentStory.slug
        ? `/stories/${encodeURIComponent(currentStory.slug)}`
        : "#";
  return (
    <div className="bottom" id="contoh">
      <section className="demo">
        <h2>📖 Contoh Pengalaman Belajar</h2>

        {loading ? (
          <p>Memuat cerita...</p>
        ) : (
          <div className="demo-in">
            <div className="pic" aria-hidden="true">
              {currentStory.cover_url && (
                <img src={currentStory.cover_url} alt="" />
              )}
            </div>

            <div>
              <span className="badge" data-level={levelLabel}>{levelLabel}</span>
              <h3>{title}</h3>
              <p>{bodyText}</p>
              <a className="btn" href={readHref} style={smallBtn}>
                Baca Sekarang →
              </a>
            </div>

            <div className="vocab">
              <h4>💡 Explore Vocabulary</h4>
              <ol>
                {kata.map((w, idx) => (
                  <li key={`${w.word}-${idx}`}>
                    <b>{w.word}</b>
                    {w.meaning_id && (
                      <>
                        <button
                          type="button"
                          className="spk"
                          aria-label={`Dengarkan: ${w.word}`}
                          onClick={() => speak(w.word)}
                        >
                          🔊
                        </button>
                        <br />
                        {w.meaning_id}
                      </>
                    )}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </section>

      <aside className="cta">
        <span className="trophy">🏆</span>
        <h3>
          Belajar Lebih Mudah,
          <br />
          Lebih Menyenangkan!
        </h3>
        <p>
          Bersama CeritaKata, kuasai bahasa Inggris melalui cerita yang seru dan
          bermakna.
        </p>
        <a className="btn" href="#level" style={smallBtn}>
          Mulai Sekarang →
        </a>
        <span className="books">📚</span>
      </aside>
    </div>
  );
};

export default Demo;