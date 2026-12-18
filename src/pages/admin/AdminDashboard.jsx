
import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  BookOpen,
  FileText,
  FilePenLine,
  Plus,
  ExternalLink,
  LogOut,
  ArrowUpRight,
  LayoutDashboard,
  Clock3,
  Menu,
  X,
} from "lucide-react";
import { supabase } from "../../lib/supabaseClient";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    published: 0,
    drafts: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);

  useEffect(() => {
    async function fetchDashboardData() {
      const { data, error } = await supabase
        .from("journal_posts")
        .select("id, title, slug, category, status, published_at")
        .eq("type", "thought")
        .order("published_at", {
          ascending: false,
          nullsFirst: false,
        });

      if (error) {
        setError(error.message);
        setLoading(false);
        return;
      }

      const allPosts = data || [];

      setPosts(allPosts.slice(0, 5));
      setStats({
        total: allPosts.length,
        published: allPosts.filter(
          (post) => post.status === "published"
        ).length,
        drafts: allPosts.filter(
          (post) => post.status === "draft"
        ).length,
      });

      setLoading(false);
    }

    fetchDashboardData();
  }, []);

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      setError(error.message);
      return;
    }

    navigate("/admin/login", { replace: true });
  }

  function formatDate(date) {
    if (!date) return "Not published";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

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
    },
    {
      label: "Write a thought",
      path: "/admin/thoughts/new",
      icon: FilePenLine,
    },
  ];

  const statCards = [
    {
      label: "Total thoughts",
      value: stats.total,
      icon: BookOpen,
      description: "All journal entries",
    },
    {
      label: "Published",
      value: stats.published,
      icon: FileText,
      description: "Visible on your website",
    },
    {
      label: "Drafts",
      value: stats.drafts,
      icon: FilePenLine,
      description: "Saved for later",
    },
  ];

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

          <nav className="space-y-2">
            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.end}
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
        <div className="fixed inset-0 z-50 bg-[#241b2d] p-6 text-white md:hidden">
          <div className="flex items-center justify-between">
            <Link to="/" className="font-serif text-3xl">
              Nivitha<span className="text-[#c6adeb]">.</span>
            </Link>

            <button onClick={() => setMobileMenu(false)}>
              <X size={24} />
            </button>
          </div>

          <nav className="mt-12 space-y-3">
            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.end}
                  onClick={() => setMobileMenu(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-4 py-4 text-sm ${
                      isActive
                        ? "bg-[#8064a8] text-white"
                        : "text-[#c9bdcf] hover:bg-white/10"
                    }`
                  }
                >
                  <Icon size={18} />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>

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

        <header className="flex items-center justify-between gap-4 border-b border-[#ded5e7] pb-7">

          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileMenu(true)}
              className="text-[#241b2d] md:hidden"
            >
              <Menu size={23} />
            </button>

            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#8064a8]">
                YOUR WORKSPACE
              </p>

              <h1 className="mt-2 font-serif text-3xl md:text-4xl">
                Dashboard
              </h1>

              <p className="mt-2 text-sm text-[#756d7c]">
                Manage your thoughts and journal entries.
              </p>
            </div>
          </div>

          <Link
            to="/thoughts"
            className="hidden items-center gap-2 border border-[#ded5e7] px-4 py-3 text-xs text-[#756d7c] transition hover:border-[#8064a8] hover:text-[#8064a8] sm:flex"
          >
            View website
            <ExternalLink size={14} />
          </Link>
        </header>

        <section className="mt-9">
          <div className="mb-5">
            <h2 className="font-serif text-2xl">Overview</h2>
            <p className="mt-1 text-xs text-[#918797]">
              Your journal at a glance
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {statCards.map((card) => {
              const Icon = card.icon;

              return (
                <div
                  key={card.label}
                  className="border border-[#ded5e7] bg-[#fbf9f5] p-6 transition hover:border-[#b8a1d9]"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-[#756d7c]">
                      {card.label}
                    </p>
                    <Icon size={19} className="text-[#8064a8]" />
                  </div>

                  <p className="mt-5 font-serif text-4xl">
                    {loading ? "—" : card.value}
                  </p>

                  <p className="mt-2 text-[11px] text-[#918797]">
                    {card.description}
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

        <section className="mt-10 border border-[#ded5e7] bg-[#fbf9f5]">

          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#ded5e7] px-6 py-5">
            <div>
              <h2 className="font-serif text-2xl">
                Recent thoughts
              </h2>
              <p className="mt-1 text-xs text-[#918797]">
                Your latest journal entries
              </p>
            </div>

            <Link
              to="/admin/thoughts"
              className="flex items-center gap-2 text-xs text-[#8064a8] hover:gap-3"
            >
              Manage all
              <ArrowUpRight size={15} />
            </Link>
          </div>

          {loading ? (
            <p className="px-6 py-12 text-center text-sm text-[#918797]">
              Loading entries...
            </p>
          ) : posts.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <BookOpen
                size={30}
                className="mx-auto text-[#b8a1d9]"
              />

              <h3 className="mt-4 font-serif text-xl">
                No thoughts yet
              </h3>

              <p className="mt-2 text-xs text-[#918797]">
                Start writing your first journal entry.
              </p>

              <Link
                to="/admin/thoughts/new"
                className="mt-6 inline-flex items-center gap-2 bg-[#241b2d] px-5 py-3 text-xs text-white hover:bg-[#8064a8]"
              >
                <Plus size={15} />
                Write a thought
              </Link>
            </div>
          ) : (
            <div>
              {posts.map((post) => (
                <div
                  key={post.id}
                  className="flex flex-wrap items-center justify-between gap-4 border-b border-[#ded5e7] px-6 py-5 last:border-b-0"
                >
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-medium">
                      {post.title}
                    </h3>

                    <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] text-[#918797]">
                      <span>
                        {post.category || "Uncategorized"}
                      </span>
                      <span>·</span>
                      <span>{formatDate(post.published_at)}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`px-3 py-1 text-[10px] uppercase tracking-wider ${
                        post.status === "published"
                          ? "bg-[#e8f0e8] text-[#456b4a]"
                          : "bg-[#eee8f3] text-[#8064a8]"
                      }`}
                    >
                      {post.status}
                    </span>

                    <Link
                      to={`/admin/thoughts/edit/${post.id}`}
                      className="text-[#8064a8] hover:text-[#241b2d]"
                      title="Edit thought"
                    >
                      <FilePenLine size={17} />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="mt-8 grid gap-4 sm:grid-cols-2">

          <Link
            to="/admin/thoughts/new"
            className="flex items-center justify-between border border-[#ded5e7] bg-[#eee8f3]/50 p-6 transition hover:border-[#8064a8]"
          >
            <div>
              <h3 className="font-serif text-xl">
                Write a thought
              </h3>
              <p className="mt-2 text-xs text-[#756d7c]">
                Create a new journal article.
              </p>
            </div>

            <Plus size={22} className="text-[#8064a8]" />
          </Link>

          <Link
            to="/admin/thoughts"
            className="flex items-center justify-between border border-[#ded5e7] bg-[#fbf9f5] p-6 transition hover:border-[#8064a8]"
          >
            <div>
              <h3 className="font-serif text-xl">
                Manage thoughts
              </h3>
              <p className="mt-2 text-xs text-[#756d7c]">
                Edit, publish or delete articles.
              </p>
            </div>

            <FileText size={22} className="text-[#8064a8]" />
          </Link>

        </section>

        <footer className="mt-10 border-t border-[#ded5e7] pt-5 text-[10px] text-[#918797]">
          BY NIVITHA · JOURNAL ADMINISTRATION
        </footer>

      </main>
    </div>
  );
}
