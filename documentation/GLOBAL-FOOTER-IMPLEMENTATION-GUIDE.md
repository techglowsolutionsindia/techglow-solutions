# GLOBAL FOOTER IMPLEMENTATION GUIDE

## 1. Project Information

- Project: TechGlow Solutions
- Version: 2.0
- Theme: Obsidian & Electric Violet
- Implementation Date: 13 December 2026
- Component: Global Reusable Footer
- Status: Implemented and Responsive Layout Approved

## 2. Purpose

The global footer architecture provides a single reusable
footer component for all applicable website pages.

Its primary objectives are:

- Eliminate duplicate footer HTML.
- Maintain consistent branding across all pages.
- Centralize footer content and navigation.
- Simplify future website maintenance.
- Reduce repetitive development and testing.
- Automatically reflect footer updates across integrated pages.

## 3. File and Folder Structure

techglow-solutions-v2/
|
|-- components/
|   |-- footer.txt
|
|-- assets/
|   |-- css/
|   |   |-- variables.css
|   |   |-- base.css
|   |   |-- layout.css
|   |   |-- footer.css
|   |   |-- responsive.css
|   |
|   |-- js/
|   |   |-- main.js
|   |
|   |-- images/
|       |-- logo/
|           |-- favicon.svg
|           |-- business-logo.svg
|
|-- documentation/
|   |-- documentation.txt
|   |-- GLOBAL-FOOTER-IMPLEMENTATION-GUIDE.md
|
|-- index.html
|-- Other applicable inner pages

## 4. File Responsibilities

| File | Responsibility |
|---|---|
| footer.txt | Complete reusable footer HTML |
| footer.css | Global footer design and styling |
| responsive.css | Tablet and mobile footer layouts |
| variables.css | Shared colours, typography and design tokens |
| base.css | Global foundational styles |
| layout.css | Shared container and layout styles |
| main.js | Dynamic footer loading and current-page handling |
| index.html | Footer placeholder and required file references |

## 5. Reusable Footer Component

File: components/footer.txt

This file contains the complete footer HTML structure.

The footer consists of four columns:

### Column 1 - Business Identity

- Business favicon or brand icon.
- Separate business wordmark.
- Business introduction.

### Column 2 - Quick Links

- About Us
- Services
- Packages
- Insights

### Column 3 - Website Solutions

- E-Commerce Websites
- Business Websites
- Creative Websites
- Local Business Websites

### Column 4 - Start Your Project

- Project introduction.
- Facebook icon.
- X (Twitter) icon.
- Instagram icon.
- YouTube icon.

### Footer Bottom Area

- Copyright information.
- Privacy Policy.
- Terms & Conditions.
- Sitemap.

All footer content must be maintained centrally
inside components/footer.txt.

## 6. HTML Integration

Add the following placeholder after the main content
of every applicable HTML page:

```html
<!-- GLOBAL FOOTER STARTED -->

<div id="global-footer"></div>

<!-- GLOBAL FOOTER ENDED -->
```

Do not duplicate the complete footer HTML inside
individual website pages.

Each applicable page must contain only one
global-footer placeholder.

## 7. Required CSS Integration

Ensure the applicable HTML page loads the shared
foundation stylesheets and footer stylesheet.

```html
<link rel="stylesheet" href="assets/css/variables.css">
<link rel="stylesheet" href="assets/css/base.css">
<link rel="stylesheet" href="assets/css/layout.css">
<link rel="stylesheet" href="assets/css/footer.css">
```

Load responsive.css after the applicable global
and page-specific stylesheets.

```html
<link rel="stylesheet" href="assets/css/responsive.css">
```

Do not duplicate existing stylesheet references.

## 8. JavaScript Integration

Ensure the following JavaScript file is loaded:

```html
<script src="assets/js/main.js" defer></script>
```

The global footer loading functionality is maintained
inside assets/js/main.js.

Primary functions:

- initializeGlobalFooter()
- initializeFooterLegalNavigation()

The JavaScript performs the following operations:

1. Locates the global-footer placeholder.
2. Fetches components/footer.txt.
3. Checks whether the request succeeds.
4. Removes applicable Live Server injected scripts.
5. Inserts the reusable footer HTML.
6. Initializes current-page link handling.
7. Provides error handling if loading fails.

Reuse the existing implementation from main.js.

Do not create duplicate footer-loading functions
inside individual page-specific JavaScript files.

## 9. Current-Page Navigation Handling

The global footer automatically identifies applicable
links pointing to the currently opened HTML page.

The current-page link is converted into a
non-clickable element with:

- is-current CSS class.
- aria-current="page" accessibility attribute.
- Highlighted text styling.
- Bold font weight.

Homepage section anchor links remain clickable.

This functionality must be verified when the redesigned
inner pages are integrated with the global footer.

## 10. Responsive Layout

### Desktop

Screen width: 1200px and above.

- Four-column grid layout.
- Vertical column separators.
- Copyright and legal navigation on the same row.

### Tablet

Screen width: 768px to 1199px.

- Two-column grid layout.
- Two rows of footer content.
- Copyright and legal navigation stacked vertically.

### Mobile

Screen width: 767px and below.

- Single-column layout.
- Horizontal separators between columns.
- Optimized logo and typography sizes.
- Responsive social media icons.
- Centered copyright and legal navigation.
- Legal links may wrap on narrow screens.

All footer responsive rules must be maintained
inside assets/css/responsive.css.

## 11. Social Media Configuration

The following social media icons are currently
displayed using inline SVG graphics:

- Facebook
- X (Twitter)
- Instagram
- YouTube

The icons are intentionally inactive because official
business profile URLs have not yet been confirmed.

Do not use generic social media homepage URLs
or fabricated business profile URLs.

Once official URLs are available:

1. Update components/footer.txt.
2. Convert the relevant icon spans into anchor elements.
3. Add the verified business profile URLs.
4. Update accessibility labels and titles.
5. Add appropriate hover and keyboard focus styles.
6. Test all social media destinations.

No external icon library is required.

## 12. Inner Page Integration

During future inner page development:

1. Include the required global CSS files.
2. Include assets/js/main.js.
3. Add the global-footer placeholder.
4. Remove any duplicated legacy footer HTML.
5. Verify that the reusable footer loads correctly.
6. Verify current-page navigation handling.
7. Check desktop, tablet and mobile responsiveness.

The existing implementation assumes HTML pages
are located in the project root directory.

For pages inside nested folders, relative paths
must be adjusted appropriately.

Legacy Version 1.0 pages will retain their original
footer until migrated to the Version 2.0 architecture.

## 13. Development and Hosting Requirements

The global footer uses JavaScript fetch() to load
the reusable component.

Use an HTTP or HTTPS development environment:

- VS Code Live Server.
- Local development server.
- Compatible static website hosting.
- GitHub Pages.

Opening HTML files directly through file://
may prevent the footer from loading.

JavaScript must be enabled in the browser.

Ensure components/footer.txt is included
in the deployed website files.

## 14. Testing and Verification Status

| Verification | Status |
|---|---|
| Homepage footer loading | Passed |
| Desktop layout | Passed |
| Tablet layout | Passed |
| Mobile layout | Passed |
| Brand identity | Passed |
| Representative homepage navigation | Passed |
| Privacy Policy destination | Passed |
| Social media icon appearance | Passed |
| Official social media destinations | Pending |
| Undeveloped inner page destinations | Pending |
| Inner page current-link handling | Pending |
| Complete keyboard accessibility testing | Pending |
| Production deployment verification | Pending |

Visual verification was completed using desktop,
tablet and mobile screenshots.

Some inner page destinations currently display
Cannot GET because those pages are not yet developed.

These destinations must be verified after the
corresponding inner pages are completed.

## 15. Maintenance Guidelines

- Maintain a single reusable footer component.
- Update footer content only in footer.txt.
- Maintain footer styling in footer.css.
- Maintain responsive overrides in responsive.css.
- Maintain loading functionality in main.js.
- Reuse existing global design tokens.
- Avoid duplicate footer HTML, CSS and JavaScript.
- Verify affected pages after shared component changes.
- Preserve existing verified functionality.
- Update documentation after approved changes.
- Create Git checkpoints after successful testing.

## 16. Reuse in Future Website Projects

This architecture is recommended for future
multi-page website projects.

Reuse the following implementation pattern:

1. Centralized footer.txt component.
2. Single HTML placeholder on applicable pages.
3. Shared JavaScript loading functionality.
4. Dedicated global footer stylesheet.
5. Centralized responsive styling.
6. Automatic current-page navigation handling.
7. Centralized documentation and testing records.

Customize the following for each new project:

- Business identity.
- Logo assets.
- Brand colours.
- Typography.
- Footer column content.
- Navigation destinations.
- Social media URLs.
- Copyright information.
- Responsive layout requirements.

Do not blindly copy project-specific content
or navigation destinations into another website.

## 17. Final Implementation Status

The TechGlow Solutions Version 2.0 global footer
has been implemented and visually approved across
desktop, tablet and mobile devices.

Remaining functional verification will be completed
during inner page development and final website testing.

This document serves as the technical reference
for global footer maintenance, integration and reuse.

---

END OF GLOBAL FOOTER IMPLEMENTATION GUIDE