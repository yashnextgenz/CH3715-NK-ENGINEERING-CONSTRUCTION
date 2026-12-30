# NK Engineering Construction website

Corporate website for a civil engineering and construction company in Namakkal,
Tamil Nadu.

- [Setup](#setup)
- [Design](#design)
- [Content](#content)
- [To confirm with the company](#to-confirm-with-the-company)

## Setup

Next.js (App Router), React, TypeScript and Tailwind CSS. Motion drives the
scroll triggers, Three.js draws the 3D hero, Resend sends the enquiry email.
Icons come from Lucide and React Icons.

```
npm install
npm run dev        # development, shows sample projects
npm run build      # production build
npm run start      # serve the production build
npm run lint
npm run typecheck
```

### Before going live

1. Copy `.env.example` to `.env.local` (or set the same values at your host).
2. Set `NEXT_PUBLIC_SITE_URL` to the real domain, then build again.
3. Verify a sending domain at resend.com and set `RESEND_API_KEY` and
   `CONTACT_FROM_EMAIL`. Send one test enquiry.

### Where to edit

| What | File |
| --- | --- |
| Phone, email, address, WhatsApp message | `data/site.ts` |
| Service text, capabilities, enquiry tips | `data/services.ts` |
| Commitments, process steps, values, reasons | `data/company.ts` |
| Questions and answers | `components/home/Questions.tsx` |
| Projects | `data/projects.ts` (instructions inside) |
| Photos and their descriptions | `data/images.ts`, `public/images` |
| Colours, type sizes, animation | `app/globals.css` |
| Fonts | `app/layout.tsx` |
| 3D hero: building, timing and camera | `components/home/buildScene.ts` |
| 3D hero: stage captions | `data/buildStages.ts` |

## Design

Two parts share one colour family: the **landing area** (the 3D hero) and the
**sections below it**, which follow a light, airy layout with round photos,
hand-drawn accents and scroll animation
([reference](https://pin.it/5i4PVW1Zw)).

### Colours

| Name | Hex | Used for |
| --- | --- | --- |
| ink | `#12282c` | Text, dark buttons |
| petrol | `#0e2226` | Landing area base, footer |
| accent | `#1c5254` | Blue-green strip, call-to-action panels, drawn accents |
| slate | `#43575a` | Secondary text |
| paper | `#f6f8f7` | Page background |
| mist | `#e6eeeb` | Alternate section background |
| sage | `#c6d3c9` | Small text on dark areas |
| signal | `#ff7a1a` | Logo orange: main action and small marks |
| signal-ink | `#b5400a` | Orange text on light backgrounds |
| error | `#a32a1c` | Form errors |
| brand-green | `#00634a` | WhatsApp only |

The tokens are at the top of `app/globals.css`. The logo orange `#ff7a1a` is
also written directly in `components/ui/Logo.tsx` and the 3D scene.

### Type

| Font | Used for |
| --- | --- |
| Mona Sans (110% width for headings) | Body text, buttons, header, landing headlines |
| Jost, weight 600 | Headings below the landing area |

| Style | Size (min to max) | Used for |
| --- | --- | --- |
| `h-hero` | 1.875 to 3.75rem | Landing headline (smaller on short desktop screens) |
| `h-page` | 2 to 3.25rem | Inner page titles |
| `h-section` | 1.5 to 2.25rem | Section headings |
| `h-item` | 1.25rem | Card headings |
| `lead` | 1.0625rem | Introductory paragraphs |

On screens 1024px and wider the base size is 87.5% (14px). Phones keep 16px.

### Layout and shapes

- Content width: at most `86rem`, side padding 1.25 to 5rem (`shell`).
- Section spacing: 4 to 7rem (`section-y`).
- Cards: white, 1.5rem corners, soft shadow (`card`).
- Buttons: pill shaped. Landing area buttons stay square.
- Photos: 2rem corners, or circles with a white ring. Inner page photos have one
  large top-left corner.
- Accents: three-stroke "burst" by headings, orange underline on page titles,
  looping thread lines (`components/ui/Doodle.tsx`), dot grid behind photos.

### Animation

| Where | What happens |
| --- | --- |
| Landing area | Scrolling builds the 3D building through five stages, ending at sunset. Drag to turn it. |
| Sections | Blocks rise into view, list items one after another |
| Photo clusters | Circles pop into place, then float gently |
| Accents | Lines draw themselves |
| Inner page top | Words rise in on load |
| Service cards | Lift on hover, icon tilts |
| Process steps | Sliding cards with arrow buttons |
| Questions | Open and close smoothly, one at a time |
| Page changes | Short cross-fade |

Visitors who turn on "reduce motion" get a still landing image and no movement.
The scroll animations are CSS, triggered by `components/ui/Reveal.tsx`.

### Page structure

| Page | Sections, in order |
| --- | --- |
| Home `/` | 3D hero, commitments strip, services, about, projects, process, expectations, questions, contact form |
| About `/about` | Title, overview, mission and vision, values, reasons, call to action |
| Services `/services` | Title, service menu, four services, call to action |
| Projects `/projects` | Title, portfolio, services, call to action |
| Contact `/contact` | Title with buttons, enquiry form, questions, map |
| Privacy `/privacy-policy` | Title, six short sections |
| 404 | Message with two buttons |

Every page has the header, footer and a floating WhatsApp button.

## Content

This is a copy of the wording on the site. **The site reads it from the code, not
from this file**, so edit the files listed above and then update this copy.

### Company details

- **Name:** NK Engineering Construction
- **Tagline:** Building with Purpose. Delivering with Commitment.
- **Short intro:** A civil engineering and construction company in Namakkal,
  specializing in government projects.
- **Phone and WhatsApp:** +91 73737 54099
- **Email:** nkenggconstruction@gmail.com
- **Address:** 256-C, Thiruchengodu Road, Near Water Tank, Namakkal – 637001,
  Tamil Nadu, India
- **WhatsApp opening message:** Hello NK Engineering Construction, I would like
  to discuss a construction project. Please share more information.

**Menu:** Home, About, Services, Projects, Contact, Get in Touch

### Landing area

- **Label:** Civil Engineering & Construction
- **Headline:** Building Strong Foundations. Creating Lasting Infrastructure.
- **Text:** Delivering dependable civil engineering, government building
  construction, renovation, and infrastructure development with a commitment to
  quality and precision.
- **Buttons:** Explore Our Services, Discuss Your Project

| Stage | Heading | Text |
| --- | --- | --- |
| Drawing | (the headline above) | |
| Foundation | It starts below the ground. | Excavation, footings and plinth come first. Everything above depends on them. |
| Structure | The frame rises, floor by floor. | Columns and slabs carry the building, each level resting on the one before. |
| Finishing | Walls, windows and finishes. | Careful finishing makes a building work well, whether it is new or being renewed. |
| Completion | Ready for everyday use. | Roads, paving and surroundings connect the finished building to the people it serves. |

Hint under the stages: "Scroll to build, drag to turn".

### Commitments strip

- **Quality Workmanship:** We focus on professional execution and attention to
  construction quality, from the first stage of work to the final finish.
- **Reliable Materials:** We emphasize the use of quality materials, because
  what goes into a structure decides how long it serves.
- **Safety Standards:** We recognize the importance of safety throughout
  construction, for the people on site and those around it.
- **Timely Completion:** We value proper coordination and orderly execution, so
  that work moves forward and finishes as planned.

### Home: services

**Comprehensive Construction & Engineering Solutions**
Delivering practical, reliable, and quality-driven solutions across construction
and infrastructure development. (Cards use each service summary below.)

### Home: about

**Engineering Excellence. Built on Trust.**

NK Engineering Construction is committed to delivering dependable construction
and civil engineering solutions. With a focus on professional workmanship,
quality materials, safety, and timely execution, we work towards creating
infrastructure that stands strong for generations.

Based on Thiruchengodu Road in Namakkal, we specialize in government projects.
Our work covers government building construction, building renovation,
infrastructure development and civil engineering works, the kinds of work where
a structure is expected to serve many people for many years.

Selector: "Type of work". Link: "Discover Our Company".

### Home: projects

**Creating Infrastructure That Matters.**
Government buildings, renovation, infrastructure development and civil
engineering works.

Our project portfolio is being updated. Please contact us to learn more about
our work. (Button: Ask About Our Work)

Photo labels: Government buildings, Renovation, Infrastructure, Civil works.
Caption: "Photographs are illustrative, not completed projects."

### Process

**From Planning to Completion.**
Construction goes well when each stage is ready for the next. This is the order
we work in, and what each step deals with.

1. **Understanding Requirements:** Every assignment starts with what it has to
   achieve. We discuss the objectives, the site and the scope of work before
   anything is planned.
   - Purpose of the building or work
   - Location and site conditions
   - Scope, drawings or tender documents
2. **Planning & Preparation:** The work is organised into a sensible order, so
   that materials, people and site preparation are ready when each stage needs
   them.
   - Sequence of work
   - Materials and workforce
   - Site preparation and access
3. **Construction & Execution:** Construction is carried out with attention to
   quality and safety, with coordination on site to keep each stage consistent
   with the last.
   - Foundation and structure
   - Walls, openings and finishes
   - Ongoing site coordination
4. **Quality & Completion:** The closing stage is about finish. Remaining items
   are attended to and the assigned work is completed against its requirements.
   - Finishing quality
   - Pending items closed
   - Completion of the assigned scope

### Expectations and reasons

Home heading: **What you can expect from us.**
A building is judged over years of use, not on the day it is handed over. These
are the habits we bring to site with that in mind.

About heading: **Careful work, from the first requirement to the last finish.**

- **Professional workmanship:** Skilled, attentive work is the basis of every
  construction activity we take on. Foundations and frames are given the same
  care as visible finishes.
- **Quality-focused execution:** Quality is considered during the work, not only
  checked at the end. Problems are easier to put right before the next stage
  covers them.
- **Reliable construction practices:** Orderly preparation and coordination keep
  the work dependable, and help each stage follow properly from the one before
  it.
- **Commitment to project requirements:** The stated scope and objectives guide
  our decisions on site, so that the finished work serves the purpose it was
  built for.

### Questions and answers

Heading: **Got a question about your project?** If yours is not answered here,
ask us directly. (Button: Ask on WhatsApp)

| Question | Answer |
| --- | --- |
| What kind of work do you take on? | Government Building Construction, Building Renovation, Infrastructure Development, Civil Engineering Works. |
| Do you work on government projects? | Yes. NK Engineering Construction is a civil engineering and construction company specializing in government projects. |
| Do you renovate existing buildings? | Yes. Building renovation is one of our four areas of work: improvements that help a building function better and serve for longer. |
| What should I include in my enquiry? | The location, the type of work and when you would like to start. Drawings, a scope of work, a tender reference or photographs of the site are helpful if you have them. |
| How is the information I send used? | We use your details to reply to your enquiry and discuss the work you asked about. We do not sell them. The Privacy Policy explains this in full. |
| Where are you based? | 256-C, Thiruchengodu Road, Near Water Tank, Namakkal – 637001, Tamil Nadu. |
| How do I start an enquiry? | Send the form below, or reach us by phone, WhatsApp or email. Include the location and the type of work. |

### Contact form

Home: **Tell Us About Your Project.** Send the form, or reach us directly by
phone, WhatsApp or email.
Contact page: **Send a business enquiry.** Include the location and the type of
work, so we can give you a useful reply.

Fields: Full Name, Phone Number, Email Address, Project Type (the four services
or Other), Message ("Location, type of work and when you would like to start").
Button: Send Enquiry.
Note: We use these details only to reply to your enquiry. See our Privacy Policy.

| Situation | Message |
| --- | --- |
| Sent | Your enquiry has been sent. |
| Email not set up | Online enquiries are not available right now. Please call or WhatsApp us instead. |
| Delivery failed | We could not send your enquiry. Please try again, or call or WhatsApp us. |
| Too many tries | Too many enquiries were sent from this connection. Please try again in a few minutes, or call us. |
| No connection | We could not reach the server. Check your connection and try again, or call or WhatsApp us. |

Spam protection: a hidden field, a 2 second minimum, and 5 enquiries per 10
minutes from one connection.

### About page

**Building Trust Through Engineering.**
A civil engineering and construction company in Namakkal, focused on government
projects and the infrastructure communities rely on.

**Construction for buildings that serve the public.**

NK Engineering Construction is a professional civil engineering and construction
company specializing in government projects.

Our work covers government building construction, building renovation,
infrastructure development and civil engineering works. We are committed to
high-quality construction through professional workmanship, quality materials,
safety standards and timely project completion.

We aim to build strong, reliable and long-lasting infrastructure while
maintaining the highest standards of quality and customer satisfaction.

Government work serves people who never see the site: the staff and visitors of
a public building, and everyone who relies on the infrastructure around it. That
is why we give attention to the parts that are hidden once a building is
finished, such as foundations, reinforcement and concrete, as well as to what
remains visible.

If you have a requirement in mind, whether a new building, the renovation of an
old one or a civil engineering work, we are glad to discuss what it involves.

- **Our Mission:** To deliver reliable construction and civil engineering
  solutions through quality workmanship, responsible execution, and professional
  commitment.
- **Our Vision:** To contribute to strong, sustainable, and long-lasting
  infrastructure through dependable engineering and construction practices.

**What we hold ourselves to.**

- **Quality:** Good materials and careful workmanship at every stage, not only in
  the parts that can be seen.
- **Integrity:** Honest communication about the work, and responsible conduct
  with clients, teams and the public.
- **Safety:** Attention to safe practice throughout construction, so that good
  work is not achieved at anyone's cost.
- **Reliability:** Work that clients and the public can depend on, long after the
  site has been cleared.
- **Commitment:** Staying with the requirement until the work is complete,
  including the details at the end.

### Services page

**Construction Solutions Built Around Your Requirements.**
Four areas of work, carried out with the same attention to quality, safety and
timely completion.

Each service also has the button "Enquire About This Service".

#### Government Building Construction

*Summary:* Construction of government buildings and institutional
infrastructure, with an emphasis on quality workmanship, dependable materials and
reliable execution.

Government and institutional buildings serve the public every day, often for
decades. We approach their construction with that responsibility in mind, from
the first stage of work to the last.

Each assignment is carried out around its stated requirements, with quality
materials, professional workmanship and attention to safety on site.

Public buildings are used by many people, so the everyday points matter as much
as the structure: sound foundations, a dependable frame, well-made openings and
finishes that stand up to regular use.

- **Key capabilities:** Government buildings; Institutional infrastructure; Work
  planned around stated requirements; Quality-focused site execution
- **Helpful to include:** Department or institution and the location; Tender or
  work reference, if there is one; Drawings, estimate or scope of work; Expected
  start date

#### Building Renovation

*Summary:* Renovation and improvement of existing buildings, focused on how well
they function, how long they last and the overall quality of the infrastructure.

An existing building can often serve much longer with the right improvements. Our
renovation works look at how the building is used today and what it needs in
order to keep performing.

The aim is practical: a building that functions better, lasts longer and is
easier to rely on.

Renovation often happens around people who still need the building. Understanding
what must stay in use, what has to change and in what order is part of planning
the work.

- **Key capabilities:** Renovation of existing buildings; Improvements to
  everyday function; Works that support durability; Careful finishing and
  completion
- **Helpful to include:** Age and present use of the building; Photographs of the
  areas concerned; What is not working today; Whether the building stays in use
  during work

#### Infrastructure Development

*Summary:* Construction and development works that support reliable, practical
and long-lasting infrastructure for everyday public use.

Infrastructure has to work under daily use, in every season. We focus on
construction and development works that are practical to use and built to last.

Sound preparation, dependable materials and coordinated execution guide the work
at every stage.

Ground conditions, drainage, access and the way people will actually use the
finished work all shape how it should be built, so they are considered from the
start.

- **Key capabilities:** Infrastructure construction works; Development works for
  public use; Planning and site preparation; Emphasis on long service life
- **Helpful to include:** Location and length or area of the work; Who will use
  it; Drawings or scope, if available; Expected start date

#### Civil Engineering Works

*Summary:* Civil engineering solutions with close attention to structural
requirements, the quality of materials and professional execution on site.

Civil engineering is the part of a project that everything else depends on. We
carry it out with close attention to structural requirements and the quality of
the materials used.

Clear coordination on site keeps the work consistent from preparation through to
completion.

Much of this work ends up below ground or inside the finished structure. That is
why it deserves care while it can still be seen and corrected.

- **Key capabilities:** General civil engineering works; Attention to structural
  requirements; Use of quality materials; Professional execution on site
- **Helpful to include:** Location and type of structure or work; Structural
  drawings, if prepared; Stage the project has reached; Expected start date

### Other page headings

| Place | Heading | Text |
| --- | --- | --- |
| Projects title | Creating Infrastructure That Matters. | Government buildings, renovation, infrastructure and civil engineering works. |
| Projects, nothing published | Our project portfolio is being updated. | Please contact us to learn more about our work. |
| Contact title | Let's Build Something Reliable Together. | Tell us what you need built, renovated or improved. You can reach us in whichever way suits you. |
| Contact map | Find us in Namakkal | The address |
| Call to action (About) | Have a Project in Mind? | Let's work together to build reliable infrastructure and lasting value. |
| Call to action (Services) | Not sure which service fits? | Describe the work in your own words. We will discuss the requirement with you and work out the next step. |
| Call to action (Projects) | Planning similar work? | Share your location, requirement and timeline, and we will discuss how the work can be carried out. |
| 404 | This page was never built. | The address may be mistyped, or the page may have moved. |

### Privacy Policy

- **What we collect:** When you send the enquiry form, we receive your name,
  phone number, email address, project type and message. If you call, email or
  message us on WhatsApp, we receive the details you choose to share there.
- **How we use it:** We use your details to reply to your enquiry and to discuss
  the work you have asked about. We do not sell them or use them for unrelated
  marketing.
- **Services that process your details:** The enquiry form is delivered to our
  inbox through an email delivery provider. The contact page shows a map from
  Google, which may receive your IP address and may set its own cookies when the
  map loads. WhatsApp links open a service run by Meta. Each of these follows its
  own privacy policy.
- **Cookies and server logs:** This website does not set advertising or analytics
  cookies. Our server briefly uses your IP address to limit spam through the
  enquiry form, and our hosting provider may keep standard access logs for
  security.
- **How long we keep it:** We keep enquiries for as long as needed to respond,
  carry out any resulting work and meet legal or accounting duties.
- **Your choices:** You can ask us to show, correct or delete the details we hold
  about you. Write to nkenggconstruction@gmail.com or call +91 73737 54099.

### Footer

Tagline, short intro, links to the pages and services, contact details, "©
(year) NK Engineering Construction. All rights reserved.", and "Photographs are
illustrative and do not show completed projects unless stated."

### Search and sharing titles

| Page | Title |
| --- | --- |
| Home | NK Engineering Construction \| Civil Engineering & Government Construction in Namakkal |
| About | About Us \| NK Engineering Construction, Namakkal |
| Services | Construction Services in Namakkal \| NK Engineering Construction |
| Projects | Projects \| NK Engineering Construction, Namakkal |
| Contact | Contact Us \| NK Engineering Construction, Namakkal |
| Privacy | Privacy Policy \| NK Engineering Construction |

Share image: `public/og.jpg`.

### Photographs and projects

The photos in `public/images` are illustrative. None shows work by the company.
With no real projects published, the live site shows the "portfolio is being
updated" message. Four sample entries appear only in development. To add a real
project, follow the steps in `data/projects.ts`.

## To confirm with the company

- **Address:** the site shows 256-C, Thiruchengodu Road. The business card shows
  61/31. Confirm which is correct.
- **Wording:** check that the descriptions of how the company plans and carries
  out work are true.
- **Not claimed anywhere:** years of experience, clients, certificates,
  contractor class, awards, statistics or completed projects. Add them only from
  real records.
- **Wanted:** photographs and details of completed works.
