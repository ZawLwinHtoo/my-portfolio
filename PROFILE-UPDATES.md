# Maintaining personal information

Edit `dist/profile.json` to change biography, education, availability, work preferences, languages, emails, or the repository-backed project experience summaries. The page fetches this public file without browser caching on load, every five minutes, and when returning to the tab. Publish the edited source through the normal Sites workflow. No database or login is required for visitors.

Do not put secrets or private records into this public file. Edits are made to source; no publicly writable admin endpoint has been introduced.

Age is calculated from `birthDate` using the profile's timezone. Yangon time and copyright year update automatically. Project repositories continue to sync through the existing GitHub integration. These are genuine time-based updates.

Academic progress, graduation, employment, location, and availability are facts that need confirmation. The site does not invent them with the passage of time. Each education record has a `stages` array. Add confirmed milestones with an ISO date and label; the latest milestone whose effectiveDate is on or before today is shown. Future milestones activate on that date. Until a confirmed change is added, the existing stage is shown with its confirmation month.

Example education stage:
`{"effectiveDate":"2027-07-01","label":"Graduate"}`
Only add that example after its factual accuracy is confirmed. It is not part of the live profile.

The user confirmed concurrent study at University of Information Technology (Software Engineering, fifth year) and Myanmar Institute of Theology (Business, fourth year, Liberal Arts Program / LAP). These are separate institutions and programs.

An embedded copy of profile.json in the `profile-snapshot` script in index.html supplies a fallback if the JSON request fails. When publishing profile edits, update both the JSON and that fallback. Offline fallback may show the last published facts; it cannot infer later real-world events.

Academic/project experience describes public repository scope. No employment history, specific individual authorship, or graduation date has been fabricated.
