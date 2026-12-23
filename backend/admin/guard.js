import { getAuth } from "../auth/currentUser.js";
import { isAdmin } from "./admins.js";

export async function getAdmin() {
  const auth = await getAuth();

  return auth && isAdmin(auth.user) ? auth.user : null;
}
