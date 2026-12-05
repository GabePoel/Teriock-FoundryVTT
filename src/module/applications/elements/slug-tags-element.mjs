import { toSlug } from "../../utils/_module.mjs";
import HTMLSuggestionsTagsElement from "./suggestions-tags-element.mjs";

/**
 * A custom HTMLElement used to render a set of slugs.
 * @category Identifiers
 */
export default class HTMLSlugTagsElement extends HTMLSuggestionsTagsElement {
  /** @inheritDoc */
  static tagName = "slug-tags";

  /** @inheritDoc */
  _formatInput(value) {
    return toSlug(value, { partial: true });
  }

  /** @inheritDoc */
  _resolveTag(slug) {
    return super._resolveTag(toSlug(slug));
  }
}
