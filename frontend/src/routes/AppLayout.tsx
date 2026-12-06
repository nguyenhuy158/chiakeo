import { resetUser } from "@huyab/analytics";
import { Link, Navigate, Outlet, useNavigate } from "@tanstack/react-router";
import {
  BookUser,
  CircleHelp,
  Layers,
  LogOut,
  Menu,
  MoreHorizontal,
  PartyPopper,
  Settings,
  Volleyball,
} from "lucide-react";
import { useState } from "react";
import { authClient } from "../adapters/browser/auth-client";
import { API_BASE } from "../adapters/browser/http-game-api";
import { ssoLogoutUrl } from "../adapters/browser/sso";
import { useAppSession } from "../adapters/react-query/session-query";
import { BrandMark } from "../components/brand";
import { GamesSidebar } from "../components/GamesSidebar";
import { MobileShellContext } from "../components/mobile-shell";
import { ThemeToggle } from "../components/theme";
import { LoadingState } from "../components/ui";
import { Col, Container, Grid } from "../ui/Grid";
import { Menu as DropdownMenu } from "../ui/Menu";
import { Sheet } from "../ui/Sheet";

/**
 * Mot man hinh, khong cuon: trang nao dat `data-one-screen` thi (ca dien thoai
 * lan may tinh) khung chiem dung chieu cao man hinh va ruot trang tu chia chieu
 * cao. Cot trai tren may tinh la mot khung cuon rieng.
 */
const APP_FRAME_CLASS =
  "flex min-h-dvh flex-col has-[[data-one-screen]]:h-dvh has-[[data-one-screen]]:overflow-hidden";
const MAIN_CLASS =
  "flex min-h-0 flex-1 flex-col py-4 sm:py-6 has-[[data-one-screen]]:py-2";

export function AppLayout() {
  const navigate = useNavigate();
  // Nguon su that duy nhat: /api/session thay ca better-auth lan cookie SSO.
  const { user, isPending } = useAppSession();
  const [gamesOpen, setGamesOpen] = useState(false);

  if (isPending) {
    return (
      <Container className="py-8">
        <LoadingState />
      </Container>
    );
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  async function handleLogout() {
    // Xoa ca hai: session better-auth nam o app, cookie SSO nam o domain cha.
    // Bo qua loi cua signOut — nguoi dang nhap bang SSO khong co session nao de
    // xoa, va du sao cung sap roi khoi trang.
    await authClient.signOut().catch(() => undefined);
    void resetUser();

    const response = await fetch(`${API_BASE}/api/session`, {
      credentials: "include",
    });
    const stillSignedIn = response.ok && Boolean((await response.json()).user);

    // Con session sau khi signOut nghia la dang vao bang SSO: phai qua trang
    // logout cua SSO moi xoa duoc cookie domain cha, dieu huong noi bo vo ich.
    if (stillSignedIn) {
      window.location.href = ssoLogoutUrl();
      return;
    }

    navigate({ to: "/login" });
  }

  const displayName = user.name;

  return (
    <MobileShellContext.Provider
      value={{ openGames: () => setGamesOpen(true) }}
    >
      <div className={APP_FRAME_CLASS}>
        <header className="sticky top-0 z-30 shrink-0 border-b border-border bg-surface">
          <Container className="flex items-center justify-between gap-2 py-3 sm:gap-3 sm:py-4">
            <div className="flex min-w-0 items-center gap-2">
              <button
                type="button"
                onClick={() => setGamesOpen(true)}
                aria-label="Danh sách cuộc chơi"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-stone-300 text-stone-700 transition hover:bg-surface-muted active:bg-stone-100 dark:border-stone-700 dark:text-stone-200 dark:active:bg-stone-700 lg:hidden"
              >
                <Menu size={20} />
              </button>
              {/* Logo la duong ve trang chu. Truoc day no la <h1> tron: vao mot
                cuoc chia tren mobile la khong con nut nao ve home — sidebar bi
                thu vao drawer, ma drawer chi liet ke cac cuoc chia.

                Chi con logo, khong con wordmark: nhin gon hon va nhuong het cho
                trong cho ten cuoc choi. Ten app van o trong <h1> sr-only ben
                duoi — bo han thi trang mat heading, hong ca screen reader lan
                SEO. */}
              <Link to="/" aria-label="Về trang chủ" className="shrink-0">
                <h1 className="sr-only">Chia kèo</h1>
                <BrandMark size={42} className="sm:hidden" />
                <BrandMark size={48} className="hidden sm:block" />
              </Link>
            </div>
            {/* gap hep hon logo/hamburger phia trai: cum nay toan nut co dinh
              (44px), khong co gi de co giãn nhu logo, nen phai tu nhuong
              truoc de logo con dat ten cuoc choi o man ~360px (TODO B5). */}
            <div className="flex items-center gap-1.5 sm:gap-3">
              <span className="hidden text-sm text-stone-600 dark:text-stone-400 sm:inline">
                {displayName}
              </span>
              <Link
                to="/shuttles"
                aria-label="Kho cầu"
                title="Kho cầu"
                className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-md border border-stone-300 bg-white text-stone-700 transition hover:bg-stone-50 active:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800 dark:active:bg-stone-700 sm:inline-flex"
                activeProps={{
                  className:
                    "border-violet-600 bg-violet-50 text-violet-700 dark:border-violet-500 dark:bg-violet-500/15 dark:text-violet-300",
                }}
              >
                <Volleyball size={18} />
              </Link>
              <Link
                to="/contacts"
                aria-label="Danh bạ"
                title="Danh bạ"
                className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-md border border-stone-300 bg-white text-stone-700 transition hover:bg-stone-50 active:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800 dark:active:bg-stone-700 sm:inline-flex"
                activeProps={{
                  className:
                    "border-violet-600 bg-violet-50 text-violet-700 dark:border-violet-500 dark:bg-violet-500/15 dark:text-violet-300",
                }}
              >
                <BookUser size={18} />
              </Link>
              <Link
                to="/bundles"
                aria-label="Cuộc chơi cha"
                title="Cuộc chơi cha"
                className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-md border border-stone-300 bg-white text-stone-700 transition hover:bg-stone-50 active:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800 dark:active:bg-stone-700 sm:inline-flex"
                activeProps={{
                  className:
                    "border-violet-600 bg-violet-50 text-violet-700 dark:border-violet-500 dark:bg-violet-500/15 dark:text-violet-300",
                }}
              >
                <Layers size={18} />
              </Link>
              <Link
                to="/fun"
                aria-label="Thống kê vui"
                title="Thống kê vui"
                className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-md border border-stone-300 bg-white text-stone-700 transition hover:bg-stone-50 active:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800 dark:active:bg-stone-700 sm:inline-flex"
                activeProps={{
                  className:
                    "border-violet-600 bg-violet-50 text-violet-700 dark:border-violet-500 dark:bg-violet-500/15 dark:text-violet-300",
                }}
              >
                <PartyPopper size={18} />
              </Link>
              <Link
                to="/settings"
                aria-label="Cài đặt"
                title="Cài đặt"
                className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-md border border-stone-300 bg-white text-stone-700 transition hover:bg-stone-50 active:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800 dark:active:bg-stone-700 sm:inline-flex"
                activeProps={{
                  className:
                    "border-violet-600 bg-violet-50 text-violet-700 dark:border-violet-500 dark:bg-violet-500/15 dark:text-violet-300",
                }}
              >
                <Settings size={18} />
              </Link>
              <DropdownMenu
                className="sm:hidden"
                trigger={(props) => (
                  <button
                    type="button"
                    {...props}
                    aria-haspopup="menu"
                    aria-label="Thêm"
                    className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-stone-300 bg-white text-stone-700 transition hover:bg-stone-50 active:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800 dark:active:bg-stone-700"
                  >
                    <MoreHorizontal size={18} />
                  </button>
                )}
                items={[
                  {
                    label: "Kho cầu",
                    icon: <Volleyball size={15} />,
                    onSelect: () => navigate({ to: "/shuttles" }),
                  },
                  {
                    label: "Danh bạ",
                    icon: <BookUser size={15} />,
                    onSelect: () => navigate({ to: "/contacts" }),
                  },
                  {
                    label: "Cuộc chơi cha",
                    icon: <Layers size={15} />,
                    onSelect: () => navigate({ to: "/bundles" }),
                  },
                  {
                    label: "Thống kê vui",
                    icon: <PartyPopper size={15} />,
                    onSelect: () => navigate({ to: "/fun" }),
                  },
                  {
                    label: "Cài đặt",
                    icon: <Settings size={15} />,
                    onSelect: () => navigate({ to: "/settings" }),
                  },
                ]}
              />
              <Link
                to="/help"
                aria-label="Hướng dẫn sử dụng"
                title="Hướng dẫn sử dụng"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-stone-300 bg-white text-stone-700 transition hover:bg-stone-50 active:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800 dark:active:bg-stone-700"
                activeProps={{
                  className:
                    "border-violet-600 bg-violet-50 text-violet-700 dark:border-violet-500 dark:bg-violet-500/15 dark:text-violet-300",
                }}
              >
                <CircleHelp size={18} />
              </Link>
              <ThemeToggle />
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex h-11 items-center gap-2 rounded-md border border-stone-300 bg-surface px-2 text-sm font-medium text-stone-700 transition hover:bg-surface-muted active:bg-stone-100 dark:border-stone-700 dark:text-stone-200 dark:active:bg-stone-700 sm:px-3"
              >
                <LogOut size={16} />
                <span className="hidden sm:inline">Thoát</span>
              </button>
            </div>
          </Container>
        </header>

        <main className="flex min-h-0 flex-1">
          <Container className={MAIN_CLASS}>
            <Grid className="min-h-0 flex-1 has-[[data-one-screen]]:grid-rows-[minmax(0,1fr)]">
              <Col
                desktop={3}
                className="hidden min-h-0 overflow-y-auto overscroll-contain lg:block"
              >
                <GamesSidebar />
              </Col>
              {/* min-w-0: cot grid mac dinh no theo min-content, mot chuoi dai khong
            ngat duoc (token, lenh CLI) se keo ca trang rong ra neu khong chan. */}
              <Col className="min-h-0 min-w-0 lg:col-span-9!">
                <Outlet />
              </Col>
            </Grid>
          </Container>
        </main>
      </div>

      <Sheet
        side="left"
        open={gamesOpen}
        onClose={() => setGamesOpen(false)}
        title="Cuộc chơi"
      >
        <GamesSidebar onNavigate={() => setGamesOpen(false)} />
      </Sheet>
    </MobileShellContext.Provider>
  );
}
