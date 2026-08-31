export const isPublicPagePath = (pathname: string) =>
  pathname === "/" || pathname === "/login" || pathname.startsWith("/share/");
