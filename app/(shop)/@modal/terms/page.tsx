// Policy page: no panel. Any new page in this group needs its own file like this one; a
// catch-all here would claim /login and /dashboard too, and Next would drop them.
export default function NoPanel() {
  return null;
}
