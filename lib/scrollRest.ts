/**
 * Resolves once the page has not scrolled for a moment, or after `longest`
 * milliseconds. Heavy work done in such a pause goes unnoticed.
 */
export function scrollRest(longest: number) {
  return new Promise<void>((resolve) => {
    let quiet: ReturnType<typeof setTimeout>;
    const finish = () => {
      clearTimeout(quiet);
      clearTimeout(limit);
      window.removeEventListener("scroll", wait);
      resolve();
    };
    const wait = () => {
      clearTimeout(quiet);
      quiet = setTimeout(finish, 160);
    };
    const limit = setTimeout(finish, longest);
    window.addEventListener("scroll", wait, { passive: true });
    wait();
  });
}
