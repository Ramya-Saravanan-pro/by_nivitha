
import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate, useParams } from "react-router-dom";
import {
  LayoutDashboard,
  BookOpen,
  FilePenLine,
  ExternalLink,
  LogOut,
  ArrowLeft,
  Save,
  Send,
  Menu,
  X,
} from "lucide-react";
import { supabase } from "../../lib/supabaseClient";

const initialForm = {
  title: "",
  slug: "",
  category: "",
  excerpt: "",
  content: "",
};

const topics = [
  "Creativity",
  "Work & Life",
  "Perspectives",
  "Discoveries",
];

const inputClass =
  "w-full rounded-md border border-[#ded5e7] bg-white px-4 py-3 text-sm text-[#241b2d] outline-none transition placeholder:text-[#aaa1b0] focus:border-[#8064a8] focus:ring-2 focus:ring-[#e9e1f3]";

function createSlug(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export default function ThoughtEditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [existingPublishedAt, setExistingPublishedAt] = useState(null);
  const [isCustomTopic, setIsCustomTopic] = useState(false);

  const navigation = [
    {
      label: "Dashboard",
      path: "/admin/dashboard",
      icon: LayoutDashboard,
      end: true,
    },
    {
      label: "All thoughts",
      path: "/admin/thoughts",
      icon: BookOpen,
      end: true,
    },
    {
      label: "Write a thought",
      path: "/admin/thoughts/new",
      icon: FilePenLine,
    },
  ];

  useEffect(() => {
    if (!isEditing) return;

    async function fetchThought() {
      const { data, error } = await supabase
        .from("journal_posts")
        .select(
          "id, title, slug, category, excerpt, content, status, published_at"
        )
        .eq("id", id)
        .eq("type", "thought")
        .single();

      if (error) {
        setError("We couldn't open this thought. Please try again.");
      } else {
        const category = data.category || "";

        setForm({
          title: data.title || "",
          slug: data.slug || "",
          category,
          excerpt: data.excerpt || "",
          content: data.content || "",
        });

        setIsCustomTopic(Boolean(category && !topics.includes(category)));
        setExistingPublishedAt(data.published_at || null);
      }

      setLoading(false);
    }

    fetchThought();
  }, [id, isEditing]);

  function handleChange(e) {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
      ...(name === "title" && !isEditing
        ? { slug: createSlug(value) }
        : {}),
    }));
  }

  function handleTopicChange(e) {
    const value = e.target.value;

    if (value === "Other") {
      setIsCustomTopic(true);
      setForm((previous) => ({
        ...previous,
        category: "",
      }));
      return;
    }

    setIsCustomTopic(false);
    setForm((previous) => ({
      ...previous,
      category: value,
    }));
  }

  async function savePost(status) {
    setError("");

    if (!form.title.trim()) {
      setError("Please add a title for your thought.");
      return;
    }

    if (!form.content.trim()) {
      setError("Please write your story before saving.");
      return;
    }

    const slug = form.slug.trim() || createSlug(form.title);

    if (!slug) {
      setError("Please enter a valid thought title.");
      return;
    }

    setSaving(true);

    const { data: existingPost, error: slugError } = await supabase
      .from("journal_posts")
      .select("id")
      .eq("slug", slug)
      .neq("id", id || "00000000-0000-0000-0000-000000000000")
      .maybeSingle();

    if (slugError) {
      setError("We couldn't check the website link. Please try again.");
      setSaving(false);
      return;
    }

    if (existingPost) {
      setError(
        "A thought with this website link already exists. Please change the title."
      );
      setSaving(false);
      return;
    }

    const payload = {
      title: form.title.trim(),
      slug,
      category: form.category.trim() || null,
      excerpt: form.excerpt.trim() || null,
      content: form.content,
      cover_image: null,
      type: "thought",
      status,
      published_at:
        status === "published"
          ? existingPublishedAt || new Date().toISOString()
          : null,
    };

    const result = isEditing
      ? await supabase
          .from("journal_posts")
          .update(payload)
          .eq("id", id)
          .select("id")
          .single()
      : await supabase
          .from("journal_posts")
          .insert(payload)
          .select("id")
          .single();

    if (result.error) {
      setError(result.error.message);
      setSaving(false);
      return;
    }

    navigate("/admin/thoughts", { replace: true });
  }

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (!error) {
      navigate("/admin/login", { replace: true });
    } else {
      setError("Unable to sign out. Please try again.");
    }
  }

  function SidebarLinks({ onNavigate }) {
    return (
      <nav className="space-y-2">
        {navigation.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              onClick={onNavigate}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 text-sm transition ${
                  isActive
                    ? "bg-[#8064a8] text-white"
                    : "text-[#c9bdcf] hover:bg-white/10 hover:text-white"
                }`
              }
            >
              <Icon size={17} />
              {item.label}
            </NavLink>
          );
        })}
      </nav>
    );
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#fbf9f5] text-sm text-[#756d7c]">
        Opening your thought...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fbf9f5] text-[#241b2d]">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-[#241b2d] px-6 py-8 text-white md:flex">
        <Link to="/" className="font-serif text-3xl tracking-wide">
          Nivitha<span className="text-[#c6adeb]">.</span>
        </Link>

        <p className="mt-2 text-[10px] uppercase tracking-[0.2em] text-[#b8a1d9]">
          Journal administration
        </p>

        <div className="mt-12">
          <p className="mb-4 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#95859f]">
            Workspace
          </p>
          <SidebarLinks />
        </div>

        <div className="mt-10 border-t border-white/10 pt-7">
          <p className="mb-4 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#95859f]">
            Website
          </p>

          <Link
            to="/thoughts"
            className="flex items-center gap-3 px-4 py-3 text-sm text-[#c9bdcf] hover:bg-white/10 hover:text-white"
          >
            <ExternalLink size={17} />
            View journal
          </Link>
        </div>

        <div className="mt-auto border-t border-white/10 pt-6">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 px-4 py-3 text-sm text-[#c9bdcf] hover:text-red-300"
          >
            <LogOut size={17} />
            Sign out
          </button>

          <p className="mt-5 px-4 text-[10px] text-[#95859f]">
            BY NIVITHA · ADMIN
          </p>
        </div>
      </aside>

      {mobileMenu && (
        <div className="fixed inset-0 z-50 bg-[#241b2d] px-6 py-8 text-white md:hidden">
          <div className="flex items-center justify-between">
            <Link to="/" className="font-serif text-3xl">
              Nivitha<span className="text-[#c6adeb]">.</span>
            </Link>

            <button onClick={() => setMobileMenu(false)}>
              <X size={24} />
            </button>
          </div>

          <p className="mb-4 mt-12 px-4 text-[10px] uppercase tracking-[0.2em] text-[#95859f]">
            Workspace
          </p>

          <SidebarLinks onNavigate={() => setMobileMenu(false)} />

          <Link
            to="/thoughts"
            onClick={() => setMobileMenu(false)}
            className="mt-8 flex items-center gap-3 px-4 py-4 text-sm text-[#c9bdcf]"
          >
            <ExternalLink size={18} />
            View journal
          </Link>

          <button
            onClick={handleLogout}
            className="mt-8 flex w-full items-center gap-3 border-t border-white/10 px-4 py-6 text-sm text-[#c9bdcf]"
          >
            <LogOut size={18} />
            Sign out
          </button>
        </div>
      )}

      <main className="min-h-screen md:ml-64">
        <div className="mx-auto max-w-4xl px-5 py-6 md:px-12 md:py-10">
          <header className="mb-12">
            <div className="flex items-start gap-3">
              <button
                onClick={() => setMobileMenu(true)}
                className="mt-1 md:hidden"
              >
                <Menu size={23} />
              </button>

              <div>
                <Link
                  to="/admin/thoughts"
                  className="mb-4 inline-flex items-center gap-2 text-xs text-[#8064a8] transition hover:text-[#241b2d]"
                >
                  <ArrowLeft size={14} />
                  Back to all thoughts
                </Link>

                <h1 className="font-serif text-3xl md:text-4xl">
                  {isEditing ? "Edit your thought" : "Write a thought"}
                </h1>

                <p className="mt-2 text-sm text-[#756d7c]">
                  Bring your ideas, experiences and stories to life.
                </p>
              </div>
            </div>
          </header>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              savePost("published");
            }}
            className="space-y-12"
          >
            <section className="space-y-7">
              <div className="border-b border-[#e3dce8] pb-3">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8064a8]">
                  01 — Article details
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="thought-title"
                    className="text-sm font-semibold"
                  >
                    Thought title
                  </label>
                  <span className="text-[11px] text-[#918797]">Required</span>
                </div>

                <input
                  id="thought-title"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  required
                  placeholder="Give your thought a title..."
                  className={`${inputClass} py-4 font-serif text-xl md:text-2xl`}
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="thought-category"
                  className="text-sm font-semibold"
                >
                  Topic
                </label>
               
                <select
                  id="thought-category"
                  value={isCustomTopic ? "Other" : form.category}
                  onChange={handleTopicChange}
                  className={`${inputClass} block h-12 w-full min-w-0 cursor-pointer appearance-none text-left`}
                  style={{ textAlignLast: "left" }}
                >
                  <option value="">Choose a topic</option>

                  {topics.map((topic) => (
                    <option key={topic} value={topic}>
                      {topic}
                    </option>
                  ))}

                  <option value="Other">Other</option>
                </select>

                {isCustomTopic && (
                  <div className="space-y-2 pt-2">
                    <label
                      htmlFor="custom-topic"
                      className="text-sm font-medium text-[#756d7c]"
                    >
                      Enter your topic
                    </label>

                    <input
                      id="custom-topic"
                      type="text"
                      value={form.category}
                      onChange={(e) =>
                        setForm((previous) => ({
                          ...previous,
                          category: e.target.value,
                        }))
                      }
                      placeholder="Type your own topic..."
                      className={inputClass}
                    />
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="thought-excerpt"
                  className="text-sm font-semibold"
                >
                  Short introduction
                </label>

                <p className="text-xs text-[#918797]">
                  A few lines that introduce your thought to readers.
                </p>

                <textarea
                  id="thought-excerpt"
                  name="excerpt"
                  value={form.excerpt}
                  onChange={handleChange}
                  rows={3}
                  placeholder="What is this thought about?"
                  className={`${inputClass} min-h-24 resize-y leading-6`}
                />
              </div>
            </section>

            <section className="space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#e3dce8] pb-3">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8064a8]">
                    02 — Your story
                  </p>
                  <h2 className="mt-2 font-serif text-2xl">
                    Full article
                  </h2>
                </div>

                <span className="text-xs text-[#918797]">
                  {form.content.length} characters
                </span>
              </div>

              <p className="text-xs text-[#918797]">
                Write your complete thought here. Your paragraphs and line
                breaks will be preserved.
              </p>

              <textarea
                name="content"
                value={form.content}
                onChange={handleChange}
                required
                rows={22}
                placeholder={`Start writing your story here...

This is where your full thought goes.

Write your paragraphs just as you want readers to see them on your website.`}
                className={`${inputClass} min-h-[520px] resize-y px-5 py-5 text-base leading-8`}
              />
            </section>

            {error && (
              <div className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <div className="flex flex-col-reverse justify-between gap-4 border-t border-[#e3dce8] py-6 sm:flex-row sm:items-center">
              <Link
                to="/admin/thoughts"
                className="text-center text-xs text-[#756d7c] transition hover:text-[#8064a8] sm:text-left"
              >
                Cancel
              </Link>

              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => savePost("draft")}
                  className="flex items-center justify-center gap-2 border border-[#cfc1dc] px-5 py-3 text-xs font-medium text-[#8064a8] transition hover:bg-[#eee8f3] disabled:opacity-50"
                >
                  <Save size={15} />
                  {saving ? "Saving..." : "Save for later"}
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center justify-center gap-2 bg-[#241b2d] px-6 py-3 text-xs font-medium text-white transition hover:bg-[#8064a8] disabled:opacity-50"
                >
                  <Send size={15} />
                  {saving
                    ? "Please wait..."
                    : isEditing
                      ? "Update and publish"
                      : "Publish now"}
                </button>
              </div>
            </div>
          </form>

          <footer className="border-t border-[#e3dce8] py-5 text-[10px] text-[#918797]">
            BY NIVITHA · JOURNAL ADMINISTRATION
          </footer>
        </div>
      </main>
    </div>
  );
}
