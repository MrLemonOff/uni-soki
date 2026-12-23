# Soki — information form

Fill in the `Answer:` lines, save the file, and tell me "the form is done". I'll put your answers into the legal pages (in Arabic, French and English), the sitemap and the settings.

- Write `none` when something doesn't apply to you, and `not yet` when you don't know yet.
- Lines marked **public** are shown on the website to everyone.
- **Never** write passwords or API keys (Google / Discord secrets) here. They go in `.env.local` only (see section F).

---

## A. Who runs Soki

These go on the Legal notice, the Terms of Use and the Privacy Policy. Moroccan law asks a website to say clearly who publishes it.

1. **Operator** (public): your full name if you run Soki as a private person, or the company / association name.
   Answer: E-Team (captain: Chtioui Mohamed Akram)

2. **Legal status** (public): private individual, auto-entrepreneur, SARL, SARLAU, association, or other.
   Answer: Hackathon team

3. **RC and / or ICE number** (public): only for a company or an auto-entrepreneur. Write `none` if you are a private individual.
   Answer: none

4. **Postal address** (public): shown on the Legal notice. A business or domiciliation address works if you don't want your home address shown.
   Answer: 40000 Marrakech, Morocco

5. **Contact e-mail** (public): where users send questions, reports and data requests (see, fix or delete their data). Ideally a dedicated address, such as contact@your-domain.
   Answer: eteam.ens@gmail.com

6. **City for disputes** (public): the Moroccan city whose courts handle disputes, usually the city where you live or where the company is registered.
   Answer: Marrakech

## B. Website and hosting

7. **Website address**: the domain Soki will use, for example `https://soki.ma`. It is used in sitemap.xml, robots.txt and the Google / Discord redirect links.
   Answer: soki.ma (most likely, not bought yet)

8. **Hosting provider** (public): the company that runs the servers, and its address. Examples: Vercel, Netlify, OVHcloud, Hostinger, a Moroccan host. Write `not yet` if you haven't chosen.
   Answer: not yet

9. **Server country** (public): the country where the data is stored, for example Morocco, France, Germany or the USA. If it is outside Morocco, Law 09-08 (articles 43–44) can require a CNDP authorisation for the transfer.
   Answer: not yet

## C. CNDP (personal data in Morocco)

10. **CNDP declaration**: Soki stores personal data (accounts, e-mails, photos), so it has to be declared to the CNDP (www.cndp.ma) before it opens to the public. Do you have a declaration or receipt number?
    Answer (number, or `not yet`): not yet

## D. Age

11. **Minimum age**: the texts currently say there is no account under 13, and that users under 18 need a parent's or guardian's permission. Keep this, or change it?
    Answer: Keep

## E. Features that change the legal texts

Tell me how these will work, so the Privacy Policy and the Terms describe the real app. Short answers are fine.

12. **Soki AI**: which AI service will power it (for example Claude, ChatGPT, Gemini, or not decided yet)? Should chats with Soki AI be saved in the account, and for how long?
    Answer:

13. **Messages and Rooms**: will messages be 1-to-1 only, or group rooms too? Text only, or also images, files, voice or video? Can you (the admin) read a message when someone reports it?
    Answer:

14. **Whiteboard and uploads**: can people upload images or files (in the whiteboard, messages or rooms)? What is the maximum size?
    Answer:

15. **Payments**: will Soki ever ask for money (a premium plan, paid courses)? If yes, which payment service?
    Answer:

16. **Advertising**: will there be ads? (Today the texts promise: no ads, and data is never sold.)
    Answer: No ads, data is never sold

17. **Visitor statistics**: do you want analytics (for example Plausible, Vercel Analytics or Google Analytics)? Google Analytics would need a cookie consent banner.
    Answer:

18. **E-mails**: will Soki send e-mails (password reset, verification, notifications)? If yes, which service (for example Resend, Brevo or Gmail)?
    Answer:

19. **Backups**: will you keep backups of the data? For how long? (The texts say backups are overwritten within 30 days.)
    Answer:

20. **Inactive accounts**: should accounts that haven't been used for a long time be deleted automatically? If yes, after how long (for example 2 years)?
    Answer:

21. **Moderation**: who handles reports (you alone, or a team)? Do you want a "Report" button on messages and profiles, or is the contact e-mail enough?
    Answer:

22. **Launch date**: when do you plan to open Soki to the public? It becomes the "last updated" date of the texts.
    Answer:

## F. Google and Discord login (no secrets here)

Don't write anything here. When you're ready:

1. Copy `.env.example` to `.env.local`.
2. Paste your Google and Discord keys into `.env.local`.
3. Restart run.bat.

The redirect links to register with Google and Discord are listed in `.env.example`.

## G. Anything else

23. Is there anything you want the rules to say (for example no politics, Arabic / French / English only in rooms)?
    Answer:
