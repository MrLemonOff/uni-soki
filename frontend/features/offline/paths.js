const OFFLINE = ["/offline", "/courses", "/tds", "/finals", "/challenges", "/messages", "/nearby", "/lab"];

export const worksOffline = (path) => path === "/" || OFFLINE.some((p) => path === p || path.startsWith(`${p}/`));
