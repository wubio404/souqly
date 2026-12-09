# app/client/

- Pages in `src/pages/<user_type>/`, routes in `src/main.jsx` wrapped with `only([...types], <Page />)`, nav links in `src/components/Layout.jsx`.
- Call the API with `api.get/post/patch/put/del` from `src/api.js`; errors throw with the server message.
- Forms: `<Form onSubmit>` + `<Field>` from `src/components/Form.jsx` (handles busy and error state).
- Styling: plain CSS in `src/styles.css` using the existing tokens and classes. No UI libraries.
- Operation-oriented screens: pickers show names, never IDs. Use the user's wording, not table names.
