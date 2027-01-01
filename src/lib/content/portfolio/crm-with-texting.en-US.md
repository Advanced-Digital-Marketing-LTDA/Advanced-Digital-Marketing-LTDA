title: Frappe CRM With Texting and Calls on Twilio | ADM
description: How we added texting and call logs to Frappe CRM. Each business gets its own system and database, and contacts can move over from GoHighLevel.

# Frappe CRM with texting | and calls built in

Service companies talk to customers by phone and lose track of who said what. This CRM keeps the texts and calls on the lead.

- **Type** Business software
- **Built with** Frappe CRM, Python, Twilio, Docker
- **Moves from** GoHighLevel

![Frappe CRM: an incoming call on a lead](crm-call)

![Frappe CRM: the lead list](crm-leads)

## The brief

A customer asks for a quote online, calls on Tuesday and texts a photo on Friday. The company needs all three on one page.

## The design

We kept the clean layout of Frappe CRM and added what was missing. Each lead and deal gets a Texts tab with the full conversation, pictures included, and saved replies for the answers a company gives every day.

## What we turned down

- **Renting another all-in-one platform.** Frappe CRM is open source, and each company's data sits in its own database.
- **One shared database for everyone.** Each business gets its own system, separate from the others.
- **Moving contacts in one blind step.** A practice run shows the counts before anything moves, and the import logs what it created.

## How it's built

We built an add-on for Frappe CRM, and Twilio carries the texts and calls. A text from an unknown number opens a new lead. When a customer replies STOP, the texts stop, and START turns them back on. Calls can go to an answering service and still show up on the lead. A website form can create a lead too.

## What the owner controls

Leads, deals, saved replies and who can sign in.

## Keep customer conversations on the lead

[See CRM management](/services/crm-management/)
