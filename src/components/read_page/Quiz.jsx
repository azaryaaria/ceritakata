import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import "../../Quiz.css";

const Quiz = () => {
  const { slug } = useParams();

  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [results, setResults] = useState({});        // BARU: hasil dari server, kuncinya id soal
  const [submitted, setSubmitted] = useState(false);
  const [checking, setChecking] = useState(false);   // BARU: sedang menunggu server
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`/api/quiz/${encodeURIComponent(slug)}`);

        if (!response.ok) {
          throw new Error(
            response.status === 404
              ? "Quiz tidak ditemukan."
              : "Gagal mengambil quiz."
          );
        }

        setQuiz(await response.json());
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchQuiz();
  }, [slug]);

  const handleSelect = (questionId, optionIndex) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  };

  // BERUBAH: jawaban dikirim ke server, hasilnya disimpan
  const handleSubmit = async () => {
    if (!quiz || Object.keys(answers).length !== quiz.questions.length) return;

    setChecking(true);
    setError("");

    try {
      const res = await fetch(`/api/quiz/${encodeURIComponent(slug)}/check`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Gagal memeriksa jawaban.");

      // ubah array hasil menjadi objek { idSoal: hasil } supaya mudah dicari
      const byId = {};
      data.results.forEach((r) => {
        byId[r.questionId] = r;
      });

      setResults(byId);
      setSubmitted(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setChecking(false);
    }
  };

  const handleRetry = () => {
    setAnswers({});
    setResults({});
    setSubmitted(false);
    setError("");
  };

  // BERUBAH: skor dihitung dari hasil server
  const score = Object.values(results).filter((r) => r.correct).length;

  if (loading) return <p>Loading quiz...</p>;
  if (!quiz) return <p>{error}</p>;
  if (quiz.questions.length === 0) return <p>Belum ada quiz untuk cerita ini.</p>;

  return (
    <section className="quiz-section" id="quiz">
      <div className="quiz-header">
        <span className="quiz-tag">Test Your Understanding</span>
        <h2>Quick Quiz</h2>
        <p>Let's see how well you understand {quiz.title}!</p>
      </div>

      <div className="quiz-questions">
        {quiz.questions.map((question, questionIndex) => {
          const result = results[question.id];       // BARU: hasil untuk soal ini (belum ada sebelum submit)

          return (
            <article className="quiz-card" key={question.id}>
              <span className="quiz-number">Question {questionIndex + 1}</span>

              <h3>{question.question}</h3>

              <div className="quiz-options">
                {question.options.map((option, optionIndex) => {
                  const isSelected = answers[question.id] === optionIndex;
                  const isCorrect = result?.correctIndex === optionIndex;   // BERUBAH: kunci dari server

                  let optionClass = "";

                  if (submitted && isCorrect) {
                    optionClass = "correct";
                  } else if (submitted && isSelected) {
                    optionClass = "incorrect";
                  } else if (isSelected) {
                    optionClass = "selected";
                  }

                  return (
                    <button
                      type="button"
                      key={optionIndex}
                      className={`quiz-option ${optionClass}`}
                      onClick={() => handleSelect(question.id, optionIndex)}
                      disabled={submitted}
                    >
                      <span className="option-letter">
                        {String.fromCharCode(65 + optionIndex)}
                      </span>
                      <span>{option}</span>
                    </button>
                  );
                })}
              </div>

              {submitted && result && (
                <div className="quiz-feedback">
                  <strong>{result.correct ? "Correct!" : "Not quite!"}</strong>
                  <p>{result.explanation}</p>
                </div>
              )}
            </article>
          );
        })}
      </div>

      <div className="quiz-footer">
        {!submitted ? (
          <>
            <p>
              {Object.keys(answers).length} of {quiz.questions.length} questions answered
            </p>

            {error && <p role="alert">{error}</p>}

            <button
              className="quiz-submit"
              onClick={handleSubmit}
              disabled={Object.keys(answers).length !== quiz.questions.length || checking}
            >
              {checking ? "Checking..." : "Check Answers"}
            </button>
          </>
        ) : (
          <div className="quiz-result">
            <h3>Your Score</h3>
            <p>{score} / {quiz.questions.length}</p>
            <button className="quiz-submit" onClick={handleRetry}>Try Again</button>
          </div>
        )}
      </div>
    </section>
  );
};

export default Quiz;