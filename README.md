# ChapQuest

**Play your way through Westlake.** ChapQuest combines a searchable Westlake High School course directory with an interactive 3D campus tour. Browse courses for grades 9–12, visit teaching spaces, take classroom quizzes, talk with fictional guides, and play instruments in the Orchestra Room.

## What you can explore

- **Course directory.** Search 144 listings from the Westlake catalog by name or course code, or filter by subject and grade. The directory covers English, Math, Science, History & Social Studies, and Computer Science. Chinese is also available as a tour lesson. [Westlake course catalog](https://whs.eanesisd.net/coursecatalog)
- **Classrooms.** Choose **Visit classroom** for a course with a playable quiz or **Preview classroom** to see the course overview in a 3D teaching space. The Computer Science Lab covers AP Computer Science A, AP Computer Science Principles, Computer Science II and III, Computer Science Independent Study, and AP Cybersecurity. Shared rooms update their whiteboard and laptop for the selected course. Featured courses also change the wall posters.
- **Quizzes.** Open the classroom laptop for a five-question quiz, answer at least four correctly to pass, and review the explanations. Quiz progress lasts for the current page session. Close a failed result to trigger the flying-teacher chase after a three-second head start. Getting caught opens three practice problems in the same subject.
- **Campus.** Explore Westbank Drive, the Commons atrium and balcony, the PAC, the Ninth Grade Center, Chaparral Stadium, the gyms, the robotics workshop, WACC, the aquatics center, and the tennis courts. Use **Places → Commons balcony** to start on the upper level, or use the stairs inside the Commons.
- **Music rooms.** The Orchestra Room has ensemble seating and playable violin, viola, cello, double bass, and harp. Click an instrument, then drag the bow or click and sweep across the harp strings. **Esc** puts it back. The Band Room and Choir Room are accessible from the PAC hallway and the **Places** menu.
- **Guide conversations.** Click a fictional teacher or student to start a conversation. Replies appear as short captions. Teacher replies can update the whiteboard with notes or a graph. Room and course credits list documented Westlake staff. Matching virtual guides display their names overhead, with portrait-based styling where a public reference was identified. The dialogue and chase characters are fictional. [Westlake staff directory](https://whs.eanesisd.net/directory)

## Run locally

Install Node.js 24 with npm and use a browser with WebGL 2. From the project directory, run:

```sh
npm ci
npm run dev
```

Open [the local tour](http://localhost:5173/). For local guide conversations, install the Vercel CLI, copy `.env.example` to `.env.local`, set `OPENAI_API_KEY`, and run `vercel dev`. Open the URL printed by the CLI.

The catalog, tour, quizzes, and instruments work without an API key. The server-side function defaults to `gpt-4.1-mini`. Set `OPENAI_MODEL=gpt-4.1-nano` to select the smaller supported model.

| Control | Action |
| --- | --- |
| WASD or arrow keys | Move |
| Mouse or drag | Look around |
| Click, tap, or E when prompted | Interact with a door, character, laptop, or instrument |
| Space | Jump or rise in flight mode |
| Shift | Run or boost in flight mode |
| F / Q | Toggle flight / descend while flying |
| V | Switch between first- and third-person views |
| M | Open Places |
| Esc | Release the mouse or leave an instrument |

## Build, test, and host

```sh
npm run build
node --test scripts/*.test.mjs
```

Vite builds the frontend into `dist/` and copies the PHP endpoint to `dist/api/chat.php`. To test the build locally, run `php -S 127.0.0.1:8080 -t dist` and open [the built tour](http://127.0.0.1:8080/). The tests check room footprints, doorway alignment, and walking surfaces.

For deployment, upload the **contents of `dist/`** to a directory served by PHP. Set `OPENAI_API_KEY` in the PHP environment. If you use a file, the chat endpoint looks for `.env` one directory above the deployed site directory. Keep it outside the web root. Live chat requires outbound HTTPS, available OpenAI API quota, and a writable PHP temporary directory for rate limiting.

## References and model fidelity

The [photo index](references/README.md) links the saved photographs to their publishers and describes the visible details. Open the [contact sheet](references/contact-sheet.jpg) to browse the set. The reconstruction includes eight courts at the Chaparral Tennis Complex, five hardwood courts and an indoor turf field at WACC, the PAC auditorium, the natatorium, the robotics workshop, and representative academic spaces.

The connected interior uses a shared coordinate system with representative dimensions for room footprints and doorways. The Commons atrium and the music rehearsal rooms are illustrative reconstructions.

The exterior follows the [annotated campus illustration](references/campus_layout.jpg) and uses the [satellite view](references/satellite%20view.png) for the shapes of paved areas and the pattern of tree cover. Parking stripes, vehicles and landscaping are representative.

The map and stadium photograph supplied with the project establish the campus’s relative placement and stadium appearance. Scene coordinates use one approximate scale derived from the map and the standard 120-yard football field, so building footprints and distances are estimates.

| Area | References used | Modeled details and remaining gaps |
| --- | --- | --- |
| Campus exterior | Supplied Westlake campus map and “Home of the Chaps” entrance photo, [district school photo on page 4](https://resources.finalsite.net/images/v1664229282/eanesisdnet/ealpvzzo78aktnnags3s/GuideforProspectiveEmployees.pdf#page=4), [school profile](https://whs.eanesisd.net/school) | Westbank Drive, Camp Craft Road, Allen Road, Pinnacle Road, concrete parking courts, major building and field locations, and the entrance’s flat lettered canopy, tapered stone piers and gridded glass doors. Footprints are traced in outline. Other façades, elevations and landscaping are approximate. |
| Performing Arts Center | Supplied PAC entrance photo and [WHS TEC photos, facility specifications and seating diagram](https://www.whstec.com/facility) | Buff stage house with school lettering, standing-seam roof and cream entrance arcade. The [auditorium preview](references/pac-interior-preview.jpg) shows the red upholstered orchestra and parterre seats, carpeted steps, wood wall panels and curved ceiling reflectors. The stage is dressed for an illustrative piano recital. Seat counts follow the published approximate totals of 670, 210 and 206. Row spacing, architectural finishes and stage geometry are estimates. The scene depicts one seating configuration. |
| Chaparral Stadium | Supplied stadium photograph, [Westlake Nation stadium information](https://www.westlakenation.com/info/facilities/stadium), [Eanes ISD track project](https://whs.eanesisd.net/news-post/~board/district-news/post/2023-bond-project-purchases-approved-1702671420027) | Full-length field, yard and hash marks, blue end zones, red running track, red home chairbacks, smaller visiting stands, glazed press box with twin roof caps, floodlights and a representative perimeter fence. The fence opening is positioned for the virtual tour. Stadium finishes, markings and ancillary details are simplified. |
| Athletics and outbuildings | [Westlake Nation facilities](https://www.westlakenation.com/info/facilities), [Dunaway project overview](https://dunaway.com/project/westlake-high-school-extracurricular-facilities/), [district aquatics opening](https://resources.finalsite.net/images/v1648142435/eanesisdnet/qyzmtje85l2b1fndf7tw/AquaticsCenterGrandOpening.pdf#page=1) | Competition Gym, PE Gym, WACC, aquatic center, baseball and softball diamonds, tennis complex, practice fields and robotics building. The WACC courts and turf, glazed pool hall, competition gym, tennis courts and robotics workshop use published facility photographs. The PE gym and smaller outbuildings remain approximate. |
| Academic buildings | [Guerra Engineering’s Ninth Grade Center project](https://guerra.com/guerraprojects/westlake-high-school-9th-grade-center-austin-texas/), [Westlake course catalog](https://whs.eanesisd.net/coursecatalog) | Walkable three-story Ninth Grade Center with a library and black box theater. District renovation photos inform the dining commons and design lab. The corridor, individual classrooms and office are representative interiors. Guide characters are fictional. |

## Deploy on Vercel

Vercel uses the Vite preset and serves the Node.js function at `/api/chat`. To enable live guide conversations, set `OPENAI_API_KEY`, `UPSTASH_REDIS_REST_URL`, and `UPSTASH_REDIS_REST_TOKEN` in the deployment's environment. The shared Redis limiter allows 20 requests per IP in a rolling 10-minute window. Local development can omit Redis.

## Audio credits

The Orchestra Room uses local excerpts from the Versilian Studios Chamber Orchestra 2 Community Edition. [Sample library](https://github.com/sgossner/VSCO-2-CE) · [CC0 license](https://github.com/sgossner/VSCO-2-CE/blob/master/LICENSE)
