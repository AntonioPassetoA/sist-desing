import Link from "next/link";
import { Avatar } from "./avatar";

type SidebarItem = {
  href: string;
  label: string;
  icon: string;
  count?: number;
  active?: boolean;
};

type SidebarSection = {
  title: string;
  items: SidebarItem[];
};

export function Sidebar({
  sections,
  userNome,
  userRole,
}: {
  sections: SidebarSection[];
  userNome: string;
  userRole: string;
}) {
  return (
    <aside className="hidden lg:flex w-60 bg-[var(--color-surface)] border-r border-[var(--color-line-soft)] p-5 flex-col shrink-0 sticky top-0 h-screen">
      <div className="flex items-center gap-2.5 px-2 pb-5 border-b border-[var(--color-line-soft)] mb-4">
        <div className="w-[30px] h-[30px] rounded-lg flex items-center justify-center text-[var(--color-bg)] font-display font-semibold text-base bg-gradient-to-br from-[var(--color-accent)] to-[var(--color-accent-deep)]">
          P
        </div>
        <div className="font-display italic font-medium text-xl tracking-tight">Pauta</div>
      </div>

      {sections.map((section) => (
        <div key={section.title}>
          <div className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-[var(--color-muted)] px-2 pt-3 pb-1.5">
            {section.title}
          </div>
          <nav className="flex flex-col">
            {section.items.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2.5 px-2.5 py-2 rounded-md text-[13.5px] font-medium mb-px transition-colors ${
                  item.active
                    ? "bg-[var(--color-ink)] text-[var(--color-bg)]"
                    : "text-[var(--color-ink-soft)] hover:bg-[var(--color-surface-2)] hover:text-[var(--color-ink)]"
                }`}
              >
                <span className="w-4 h-4 shrink-0 opacity-90 flex items-center justify-center">
                  {item.icon}
                </span>
                <span className="flex-1">{item.label}</span>
                {item.count != null && (
                  <span
                    className={`font-mono text-[10px] px-1.5 py-px rounded-full ${
                      item.active
                        ? "bg-[rgb(242_237_227_/_0.15)] text-[var(--color-bg)]"
                        : "bg-[var(--color-line-soft)] text-[var(--color-muted)]"
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </Link>
            ))}
          </nav>
        </div>
      ))}

      <div className="mt-auto pt-4 border-t border-[var(--color-line-soft)]">
        <form action="/api/auth/logout" method="POST">
          <button className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg hover:bg-[var(--color-surface-2)] w-full">
            <Avatar nome={userNome} size={32} />
            <div className="flex flex-col leading-tight text-left">
              <span className="text-[13px] font-medium text-[var(--color-ink)] truncate">
                {userNome}
              </span>
              <span className="text-[11px] text-[var(--color-muted)]">{userRole} · sair</span>
            </div>
          </button>
        </form>
      </div>
    </aside>
  );
}
