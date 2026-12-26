export const saveSession = ({ token, user }) => {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
  window.dispatchEvent(new Event("authChange"));
};

export const getStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user")) || {};
  } catch {
    return {};
  }
};

// Only decides which links to show. The server checks the role on every request.
export const isAdminUser = () => Boolean(getStoredUser().isAdmin);

export const homePathFor = (user) => {
  if (user.isAdmin) return "/admin";
  return user.verification_status === "verified" ? "/" : "/verify-identity";
};
