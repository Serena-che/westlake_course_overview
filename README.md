# Courses Overview · Westlake High School

A desktop web tour built with React, Vite, React Three Fiber and PHP. The tour starts on Westbank Drive at eye level. The outdoor campus is one walkable scene, with entrances to the school, PAC hallway, PE Gym, Ninth Grade Center, robotics workshop, Eanes Aquatics Center and WACC. Inside the academic corridor, doors lead to sample Algebra I, Biology I and English I classrooms and a representative principal’s office.

## Run locally

Install Node.js 24 with npm and PHP 8.1 or newer with cURL and mbstring. In the project directory run:

```sh
npm install
npm run dev
```

Open http://127.0.0.1:5173 in a WebGL 2 browser. The launcher starts Vite and PHP. Ctrl+C stops both.

- Select **Start walking**. Use **WASD** or the arrow keys to move, **Shift** to run, and the mouse to look.
- Click the open laptop in a teaching space to take its five-question subject quiz. You can also approach it and press **E**. Each answer includes an explanation. Close and reopen a quiz to resume during the same page session, then review missed questions after scoring. Score at least 4 out of 5 to pass. Retakes cycle through the subject’s question bank. Closing a failed result starts a flying-teacher chase that follows you between locations. If caught, correctly answer three extra problems in the same subject to return to exploring.
- Click or tap a door to enter or a character to talk. The PAC entrance opens into a hallway with the auditorium on the right. The competition gym opens off the academic corridor. The connected interior uses an illustrative metre-scale plan. Each classroom has one bay off the academic wing. You can walk through its doorway, click it, or press **E**. With the mouse captured, aim the center dot at the person and click. You can also press **E** when an interaction appears at a doorway or near a character. Press **V** or select **Third person** in the toolbar to switch camera views. In third person, drag or move the captured mouse to orbit the character. Walking turns the character toward the direction of travel. Characters walk around and pause to talk. Replies appear as short captions with an optional **Next** button. Press **Esc** to release the mouse or **M** to open the destination menu. Click the scene to capture the mouse again. Drag to look also works with the pointer released.
- Walk from Westbank Drive up to the main entrance, then approach a classroom door. Ask the teacher to graph `y = 2x + 1` and close the conversation to see the updated whiteboard. **Places** and **Courses** provide direct access to tour stops.

The PHP endpoint reads `OPENAI_API_KEY` or `openai_api_key` from the project root’s `.env`, or `OPENAI_API_KEY` from the server environment. Dialogue defaults to `gpt-4.1-mini`. Set `OPENAI_MODEL=gpt-4.1-nano` to use the smaller non-reasoning model. Live chat requires available API quota. Conversation history lasts for the current page session.

## References and model fidelity

The [photo index](references/README.md) links the saved photographs to their publishers and describes the visible details. Open the [contact sheet](references/contact-sheet.jpg) to browse the set. The reconstruction includes eight courts at the Chaparral Tennis Complex, five hardwood courts and an indoor turf field at WACC, the PAC auditorium, the natatorium, the robotics workshop, and representative academic spaces.

The connected interior has its own coordinate system. It uses design dimensions for the tour, independent of the exterior campus illustration. Run `node --test scripts/interior-layout.test.mjs` to check room footprints and shared thresholds.

The exterior follows the [annotated campus illustration](references/campus_layout.jpg) and uses the [satellite view](references/satellite%20view.png) for the shapes of paved areas and the pattern of tree cover. Parking stripes, vehicles and landscaping are representative.

The map and stadium photograph supplied with the project establish the campus’s relative placement and stadium appearance. Scene coordinates use one approximate scale derived from the map and the standard 120-yard football field, so building footprints and distances are estimates.

| Area | References used | Modeled details and remaining gaps |
| --- | --- | --- |
| Campus exterior | Supplied Westlake campus map and “Home of the Chaps” entrance photo, [district school photo on page 4](https://resources.finalsite.net/images/v1664229282/eanesisdnet/ealpvzzo78aktnnags3s/GuideforProspectiveEmployees.pdf#page=4), [school profile](https://whs.eanesisd.net/school) | Westbank Drive, Camp Craft Road, Allen Road, Pinnacle Road, concrete parking courts, major building and field locations, and the entrance’s flat lettered canopy, tapered stone piers and gridded glass doors. Footprints are traced in outline. Other façades, elevations and landscaping are approximate. |
| Performing Arts Center | Supplied PAC entrance photo and [WHS TEC photos, facility specifications and seating diagram](https://www.whstec.com/facility) | Buff stage house with school lettering, standing-seam roof and cream entrance arcade. The [auditorium preview](references/pac-interior-preview.jpg) shows the red upholstered orchestra and parterre seats, carpeted steps, wood wall panels and curved ceiling reflectors. The stage is dressed for an illustrative piano recital. Seat counts follow the published approximate totals of 670, 210 and 206. Row spacing, architectural finishes and stage geometry are estimates. The scene depicts one seating configuration. |
| Chaparral Stadium | Supplied stadium photograph, [Westlake Nation stadium information](https://www.westlakenation.com/info/facilities/stadium), [Eanes ISD track project](https://whs.eanesisd.net/news-post/~board/district-news/post/2023-bond-project-purchases-approved-1702671420027) | Full-length field, yard and hash marks, blue end zones, red running track, red home chairbacks, smaller visiting stands, glazed press box with twin roof caps, floodlights and a representative perimeter fence. The fence opening is positioned for the virtual tour. Stadium finishes, markings and ancillary details are simplified. |
| Athletics and outbuildings | [Westlake Nation facilities](https://www.westlakenation.com/info/facilities), [Dunaway project overview](https://dunaway.com/project/westlake-high-school-extracurricular-facilities/), [district aquatics opening](https://resources.finalsite.net/images/v1648142435/eanesisdnet/qyzmtje85l2b1fndf7tw/AquaticsCenterGrandOpening.pdf#page=1) | Competition Gym, PE Gym, WACC, aquatic center, baseball and softball diamonds, tennis complex, practice fields and robotics building. The WACC courts and turf, glazed pool hall, competition gym, tennis courts and robotics workshop use published facility photographs. The PE gym and smaller outbuildings remain approximate. |
| Academic buildings | [Guerra Engineering’s Ninth Grade Center project](https://guerra.com/guerraprojects/westlake-high-school-9th-grade-center-austin-texas/), [Westlake course catalog](https://whs.eanesisd.net/coursecatalog) | Walkable three-story Ninth Grade Center with a library and black box theater. District renovation photos inform the dining commons and design lab. The corridor, individual classrooms and office are representative interiors. Guide characters are fictional. |

## PHP hosting

Run `npm run build` locally and upload the **contents of dist/** to a directory served by PHP. Keep the API key outside the web root. PHP needs outbound HTTPS and a writable temporary directory for rate limiting. To preview the deployment locally, run `php -S 127.0.0.1:8080 -t dist` and open http://127.0.0.1:8080.

The orchestra room uses local excerpts from the [Versilian Studios Chamber Orchestra 2 Community Edition](https://github.com/sgossner/VSCO-2-CE), distributed under [CC0](https://github.com/sgossner/VSCO-2-CE/blob/master/LICENSE).
