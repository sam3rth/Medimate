import Link from "next/link";

interface UserNameTagProps {
  fullName?: string | null;
  email?: string | null;
}

export function UserNameTag({ fullName, email }: UserNameTagProps) {
  const nameToUse = fullName?.trim() || email?.split("@")[0] || "User";

  const getInitials = (name: string) => {
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2 && parts[0] && parts[parts.length - 1]) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  const initials = getInitials(nameToUse);

  return (
    <Link
      href="/profile"
      title={`Logged in as ${email || nameToUse} (Click to view profile)`}
      className="group flex items-center gap-2.5 rounded-full border border-slate-200/80 bg-slate-50/90 py-1 pl-1 pr-3 transition-all duration-200 hover:border-medical-300 hover:bg-medical-50/60 hover:shadow-sm"
    >
      {/* Avatar Circle with Initials and Active Status Dot */}
      <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-medical-500 to-teal-600 text-xs font-bold text-white shadow-sm ring-2 ring-medical-100 transition-transform duration-200 group-hover:scale-105">
        {initials}
        <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
      </div>

      {/* User Info Label */}
      <div className="flex flex-col text-left">
        <div className="flex items-center gap-1.5">
          <span className="max-w-[120px] truncate text-xs font-semibold text-slate-800 transition-colors group-hover:text-medical-700 sm:max-w-[160px]">
            {nameToUse}
          </span>
          <span className="inline-flex items-center rounded-md bg-medical-100/70 px-1.5 py-0.5 text-[10px] font-medium text-medical-700">
            Signed in
          </span>
        </div>
        {email && (
          <span className="max-w-[120px] truncate text-[10px] text-slate-400 sm:max-w-[160px]">
            {email}
          </span>
        )}
      </div>
    </Link>
  );
}
