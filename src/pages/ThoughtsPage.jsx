
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { supabase } from "../lib/supabaseClient";

export default function ThoughtsPage() {
  const [thoughts, setThoughts] = useState([]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchThoughts() {
      const { data, error } = await supabase
        .from("journal_posts")
        .select("id, title, slug, excerpt, category, cover_image, published_at")
        .eq("type", "thought")
        .eq("status", "published")
        .order("published_at", { ascending: false, nullsFirst: false });

      if (error) {
        setError("Unable to load thoughts.");
      } else {
        setThoughts(data || []);
      }

      setLoading(false);
    }

    fetchThoughts();
  }, []);

  const categories = [
    "All",
    ...new Set(thoughts.map((post) => post.category).filter(Boolean)),
  ];

  const filteredThoughts =
    activeCategory === "All"
      ? thoughts
      : thoughts.filter((post) => post.category === activeCategory);

  function formatDate(date) {
    if (!date) return "";
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  return (
    <main className="min-h-screen bg-[#fbf9f5] px-6 pb-24 pt-32 md:px-12">
      <div className="mx-auto max-w-7xl">
        <div>
          <p className="text-[10px] uppercase tracking-[0.22em] text-[#8064a8]">
            THE JOURNAL
          </p>

          <h1 className="mt-5 font-serif text-5xl text-[#241b2d] md:text-7xl">
            Thoughts<span className="text-[#8064a8]">.</span>
          </h1>

          <p className="mt-5 max-w-lg text-sm leading-7 text-[#756d7c]">
            Ideas, experiences and perspectives worth sharing.
          </p>
        </div>

        {!loading && !error && thoughts.length > 0 && (
          <div className="mt-12 flex flex-wrap gap-3 border-b border-[#ded5e7] pb-6">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={`rounded-full border px-4 py-2 text-xs transition-all ${
                  activeCategory === category
                    ? "border-[#8064a8] bg-[#8064a8] text-white"
                    : "border-[#ded5e7] text-[#756d7c] hover:border-[#8064a8] hover:text-[#8064a8]"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        )}

        {loading && (
          <p className="py-24 text-center text-sm text-[#918797]">
            Loading thoughts...
          </p>
        )}

        {error && (
          <p className="py-24 text-center text-sm text-[#756d7c]">
            {error}
          </p>
        )}

        {!loading && !error && thoughts.length === 0 && (
          <p className="border-t border-[#ded5e7] py-20 text-center font-serif text-2xl text-[#241b2d]">
            No thoughts published yet.
          </p>
        )}

        {!loading && !error && filteredThoughts.length > 0 && (
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredThoughts.map((thought, index) => (
              <motion.article
                key={thought.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: (index % 3) * 0.08 }}
                className="flex h-full flex-col overflow-hidden border border-[#ded5e7] bg-white/60 transition-all duration-300 hover:-translate-y-1 hover:border-[#b8a1d9] hover:shadow-lg hover:shadow-[#241b2d]/5"
              >
                {thought.cover_image ? (
                  <div className="overflow-hidden">
                    <img
                      src={thought.cover_image}
                      alt={thought.title}
                      loading="lazy"
                      className="aspect-[16/10] w-full object-cover transition-transform duration-700 hover:scale-105"
                    />
                  </div>
                ) : (
                  <div className="flex aspect-[16/10] items-center justify-center bg-[#eee8f3]">
                    <span className="font-serif text-5xl text-[#b8a1d9]">
                      N.
                    </span>
                  </div>
                )}

                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[10px] uppercase tracking-[0.16em] text-[#8064a8]">
                      {thought.category || "THOUGHT"}
                    </span>

                    <span className="text-[10px] text-[#918797]">
                      {formatDate(thought.published_at)}
                    </span>
                  </div>

                  <h2 className="mt-4 font-serif text-2xl leading-snug text-[#241b2d]">
                    {thought.title}
                  </h2>

                  <p className="mt-3 line-clamp-3 flex-1 text-sm leading-7 text-[#756d7c]">
                    {thought.excerpt}
                  </p>

                  <Link
                    to={`/thoughts/${thought.slug}`}
                    className="mt-6 inline-flex w-fit items-center gap-2 border-b border-[#8064a8] pb-1 text-xs font-medium text-[#8064a8] transition-all hover:gap-3"
                  >
                    Read more
                    <ArrowUpRight size={14} />
                  </Link>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
