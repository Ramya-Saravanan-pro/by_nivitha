
import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  BookOpen,
  FilePenLine,
  ExternalLink,
  LogOut,
  Plus,
  Search,
  Pencil,
  Trash2,
  ArrowUpRight,
  CalendarDays,
  Menu,
  X,
} from "lucide-react";
import { supabase } from "../../lib/supabaseClient";

export default function AdminThoughtsPage() {
  const navigate = useNavigate();

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);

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
    fetchPosts();
  }, []);

  async function fetchPosts() {
    setLoading(true);

    const { data, error } = await supabase
      .from("journal_posts")
      .select(
        "id, title, slug, excerpt, category, cover_image, status, published_at"
      )
      .eq("type", "thought")
      .order("published_at", {
        ascending: false,
        nullsFirst: false,
      });

    if (error) {
      setError(error.message);
    } else {
      setPosts(data || []);
      setError("");
    }

    setLoading(false);
  }

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      setError(error.message);
      return;
    }

    navigate("/admin/login", { replace: true });
  }

  async function deletePost(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this thought?"
    );

    if (!confirmed) return;

    const { error } = await supabase
      .from("journal_posts")
      .delete()
      .eq("id", id)
      .eq("type", "thought");

    if (error) {
      setError(error.message);
      return;
    }

    fetchPosts();
  }

  function formatDate(date) {
    if (!date) return "Not published";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  const counts = {
    all: posts.length,
    published: posts.filter(
      (post) => post.status === "published"
    ).length,
    draft: posts.filter(
      (post) => post.status === "draft"
    ).length,
  };

  const filters = [
    { label: "All thoughts", value: "all" },
    { label: "Published", value: "published" },
    { label: "Drafts", value: "draft" },
  ];

  const filteredPosts = posts.filter((post) => {
    const matchesFilter =
      filter === "all" || post.status === filter;

    const searchText = search.toLowerCase();

    const matchesSearch =
      post.title?.toLowerCase().includes(searchText) ||
      post.category?.toLowerCase().includes(searchText) ||
      post.excerpt?.toLowerCase().includes(searchText);

    return matchesFilter && matchesSearch;
  });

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
                `flex items-center gap-3 px-4 py-3 text-sm transition-all ${
                  isActive
                    ? "bg-[#8064a8] text-white shadow-lg shadow-black/10"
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

  return (
    <div className="min-h-screen bg-[#f7f5f1] text-[#241b2d]">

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
            className="flex items-center gap-3 px-4 py-3 text-sm text-[#c9bdcf] transition hover:bg-white/10 hover:text-white"
          >
            <ExternalLink size={17} />
            View journal
          </Link>
        </div>

        <div className="mt-auto border-t border-white/10 pt-6">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 px-4 py-3 text-sm text-[#c9bdcf] transition hover:bg-red-500/10 hover:text-red-300"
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

      <main className="min-h-screen px-5 py-6 md:ml-64 md:px-10 md:py-10">
        <div className="mx-auto w-full max-w-[1400px]">

          <header className="flex items-center justify-between gap-4 border-b border-[#ded5e7] pb-7">
            <div className="flex min-w-0 items-center gap-4">
              <button
                onClick={() => setMobileMenu(true)}
                className="shrink-0 text-[#241b2d] md:hidden"
              >
                <Menu size={23} />
              </button>

              <div className="min-w-0">
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#8064a8]">
                  YOUR JOURNAL
                </p>

                <h1 className="mt-2 font-serif text-3xl md:text-4xl">
                  All Thoughts
                </h1>

                <p className="mt-2 text-sm text-[#756d7c]">
                  Manage your ideas, experiences and stories.
                </p>
              </div>
            </div>

            <Link
              to="/admin/thoughts/new"
              className="flex shrink-0 items-center gap-2 bg-[#241b2d] px-4 py-3 text-xs text-white transition hover:bg-[#8064a8] sm:px-5"
            >
              <Plus size={16} />
              <span className="hidden sm:inline">Write a thought</span>
              <span className="sm:hidden">Write</span>
            </Link>
          </header>

          <section className="mt-9">
            <div className="mb-5">
              <h2 className="font-serif text-2xl">
                Overview
              </h2>
              <p className="mt-1 text-xs text-[#918797]">
                Your journal at a glance
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {[
                {
                  label: "Total thoughts",
                  value: counts.all,
                  description: "All journal entries",
                  icon: BookOpen,
                },
                {
                  label: "Published",
                  value: counts.published,
                  description: "Visible on your website",
                  icon: ExternalLink,
                },
                {
                  label: "Drafts",
                  value: counts.draft,
                  description: "Saved for later",
                  icon: FilePenLine,
                },
              ].map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.label}
                    className="border border-[#ded5e7] bg-[#fbf9f5] p-5 transition hover:border-[#b8a1d9] md:p-6"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-xs text-[#756d7c]">
                        {item.label}
                      </p>
                      <Icon size={19} className="text-[#8064a8]" />
                    </div>

                    <p className="mt-5 font-serif text-4xl">
                      {loading ? "—" : item.value}
                    </p>

                    <p className="mt-2 text-[11px] text-[#918797]">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {error && (
            <p className="mt-6 border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </p>
          )}

          <section className="mt-10">
            <div className="mb-6 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
              <div>
                <h2 className="font-serif text-2xl">
                  Your thoughts
                </h2>
                <p className="mt-1 text-xs text-[#918797]">
                  Browse and manage your journal entries.
                </p>
              </div>

              <div className="flex w-full items-center gap-3 border border-[#ded5e7] bg-[#fbf9f5] px-4 py-3 lg:max-w-xs">
                <Search size={16} className="shrink-0 text-[#918797]" />

                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search thoughts..."
                  className="w-full min-w-0 bg-transparent text-xs outline-none placeholder:text-[#a49aa9]"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 border-b border-[#ded5e7] pb-5">
              {filters.map((item) => (
                <button
                  key={item.value}
                  onClick={() => setFilter(item.value)}
                  className={`flex items-center gap-2 px-4 py-2.5 text-xs transition ${
                    filter === item.value
                      ? "bg-[#8064a8] text-white"
                      : "border border-[#ded5e7] bg-[#fbf9f5] text-[#756d7c] hover:border-[#8064a8]"
                  }`}
                >
                  {item.label}
                  <span className="opacity-75">
                    {counts[item.value]}
                  </span>
                </button>
              ))}
            </div>

            {loading ? (
              <div className="border-b border-[#ded5e7] py-24 text-center">
                <p className="text-sm text-[#918797]">
                  Loading your journal...
                </p>
              </div>
            ) : filteredPosts.length === 0 ? (
              <div className="mt-7 border border-[#ded5e7] bg-[#fbf9f5] px-6 py-20 text-center">
                <BookOpen
                  size={32}
                  className="mx-auto text-[#b8a1d9]"
                />

                <h3 className="mt-5 font-serif text-2xl">
                  {search ? "No matching thoughts" : "Nothing here yet"}
                </h3>

                <p className="mt-2 text-sm text-[#756d7c]">
                  {search
                    ? "Try another search."
                    : "Your next idea can start here."}
                </p>

                {!search && (
                  <Link
                    to="/admin/thoughts/new"
                    className="mt-6 inline-flex items-center gap-2 bg-[#241b2d] px-5 py-3 text-xs text-white transition hover:bg-[#8064a8]"
                  >
                    <Plus size={15} />
                    Write your first thought
                  </Link>
                )}
              </div>
            ) : (
              <div className="mt-7 grid grid-cols-1 items-stretch gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {filteredPosts.map((post) => (
                  <article
                    key={post.id}
                    className="group flex h-full min-w-0 flex-col overflow-hidden border border-[#ded5e7] bg-[#fbf9f5] transition duration-300 hover:-translate-y-1 hover:border-[#b8a1d9] hover:shadow-lg hover:shadow-[#241b2d]/5"
                  >
                    <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-[#eee8f3]">
                      {post.cover_image ? (
                        <img
                          src={post.cover_image}
                          alt={post.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center">
                          <span className="font-serif text-6xl text-[#b8a1d9]">
                            N.
                          </span>
                        </div>
                      )}

                      <span
                        className={`absolute right-3 top-3 px-3 py-1.5 text-[9px] uppercase tracking-wider ${
                          post.status === "published"
                            ? "bg-[#e8f0e8] text-[#456b4a]"
                            : "bg-[#eee8f3] text-[#8064a8]"
                        }`}
                      >
                        {post.status}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[10px] uppercase tracking-[0.15em] text-[#8064a8]">
                          {post.category || "Uncategorized"}
                        </span>

                        <span className="flex items-center gap-1.5 text-[10px] text-[#918797]">
                          <CalendarDays size={12} />
                          {formatDate(post.published_at)}
                        </span>
                      </div>

                      <h3 className="mt-4 line-clamp-2 min-h-[3.5rem] font-serif text-2xl leading-snug text-[#241b2d]">
                        {post.title}
                      </h3>

                      <p className="mt-3 line-clamp-3 min-h-[4.5rem] text-xs leading-6 text-[#756d7c]">
                        {post.excerpt || "No description added yet."}
                      </p>

                      <div className="mt-auto flex items-center justify-between border-t border-[#ded5e7] pt-4">
                        <Link
                          to={`/admin/thoughts/edit/${post.id}`}
                          className="flex items-center gap-2 text-xs font-medium text-[#8064a8] transition hover:text-[#241b2d]"
                        >
                          <Pencil size={14} />
                          Edit
                        </Link>

                        <div className="flex items-center gap-4">
                          {post.status === "published" && (
                            <Link
                              to={`/thoughts/${post.slug}`}
                              target="_blank"
                              rel="noreferrer"
                              title="Preview"
                              className="text-[#918797] transition hover:text-[#8064a8]"
                            >
                              <ExternalLink size={16} />
                            </Link>
                          )}

                          <button
                            onClick={() => deletePost(post.id)}
                            title="Delete"
                            className="text-[#b58a8a] transition hover:text-red-600"
                          >
                            <Trash2 size={16} />
                          </button>

                          <Link
                            to={`/admin/thoughts/edit/${post.id}`}
                            className="flex items-center gap-1 text-[10px] text-[#918797] transition hover:text-[#8064a8]"
                          >
                            Open
                            <ArrowUpRight size={13} />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          <footer className="mt-10 border-t border-[#ded5e7] pt-5 text-[10px] text-[#918797]">
            BY NIVITHA · JOURNAL ADMINISTRATION
          </footer>
        </div>
      </main>
    </div>
  );
}
