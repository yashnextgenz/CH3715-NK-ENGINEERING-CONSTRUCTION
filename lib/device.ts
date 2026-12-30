/**
 * True only when the visitor has turned on their browser's data saver. The
 * browser's own speed estimate is not used: one slow reply from the server is
 * enough for it to report "2g" on a fast connection.
 */
export function prefersLightPage() {
  const { connection } = navigator as Navigator & {
    connection?: { saveData?: boolean };
  };
  return connection?.saveData === true;
}
