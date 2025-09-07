import { htmlToDesignTree } from "./htmlToTree.js";

export function parseGoogleStitch(input) {
  // input can be HTML string or file contents
  return htmlToDesignTree(input);
}