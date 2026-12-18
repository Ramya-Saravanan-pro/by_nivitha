
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { supabase } from "../lib/supabaseClient";

export default function ThoughtDetailPage() {
  const { slug } = useParams();
  const [thought, setThought] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchThought() {
      setLoading(true);
      setError("");
      setThought(null);

      const { data, error } = await supabase
        .from("journal_posts")
        .select(
          "id, title, slug, excerpt, content, category, cover_image, published_at"
        )
        .eq("slug", slug)
        .eq("type", "thought")
        .eq("status", "published")
        .single();

      if (error) {
        setError("This thought could not be found.");
      } else {
        setThought(data);
      }

      setLoading(false);
    }

    fetchThought();
  }, [slug]);

  function formatDate(date) {
    if (!date) return "";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#fbf9f5] px-6 pt-28 text-center text-sm text-[#756d7c]">
        Loading thought...
      </main>
    );
  }

  if (error || !thought) {
    return (
      <main className="min-h-screen bg-[#fbf9f5] px-6 pt-28 text-center">
        <h1 className="font-serif text-3xl text-[#241b2d]">
          Thought not found.
        </h1>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#fbf9f5] px-6 pb-16 pt-24 md:px-12">
      <article className="mx-auto max-w-3xl">
        
        <header className="mt-7">
          <p className="text-[10px] uppercase tracking-[0.2em] text-[#8064a8]">
            {thought.category || "THOUGHT"}
          </p>

          <h1 className="mt-3 font-serif text-4xl leading-tight text-[#241b2d] md:text-6xl">
            {thought.title}
          </h1>

          <p className="mt-4 text-xs text-[#918797]">
            {formatDate(thought.published_at)}
          </p>

          {thought.excerpt && (
            <p className="mt-6 border-l-2 border-[#b8a1d9] pl-4 text-base leading-7 text-[#756d7c]">
              {thought.excerpt}
            </p>
          )}
        </header>

        {thought.cover_image && (
          <div className="mt-8 overflow-hidden">
            <img
              src={thought.cover_image}
              alt={thought.title}
              className="max-h-[480px] w-full object-cover"
            />
          </div>
        )}

        <div className="mt-8 whitespace-pre-wrap break-words text-[15px] leading-8 text-[#42394a]">
          {thought.content}
        </div>

        <footer className="mt-12 border-t border-[#ded5e7] pt-6">
          <Link
            to="/thoughts"
            className="inline-flex items-center gap-2 text-sm text-[#8064a8] transition-all hover:gap-3"
          >
            <ArrowLeft size={15} />
            Back to all thoughts
          </Link>
        </footer>
      </article>
    </main>
  );
}
