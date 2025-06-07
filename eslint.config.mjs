// @ts-check
import withNuxt from "./.nuxt/eslint.config.mjs";

export default withNuxt(
  // Your custom configs here
  {
    rules: {
      // Disable the self-closing tag rule for Vue files
      "vue/html-self-closing": "off",
    },
  }
);
