---
name: better-dashboards
description: "Build clean, accessible dashboards with coss ui and shadcn/ui."
---

this skill is mostly for coss ui and shadcn ui for complement ing and making some of the best dashboards like cloudflare, Cal.com, dub.co

we'll mostly focus on 

- Creating clean, maintainable UI components
- Building responsive, accessible dashboards
- Following shadcn/ui patterns and best practices

## what no to do:
1. Over-abstract components with complex HOCs or render props
2. Write monolithic components with mixed concerns
3. Ignore accessibility (a11y) requirements
4. Duplicate code instead of extracting reusable components
5. you over write things when you produce the code, the end user feels it's too much cluttered and feels overwhelmed, so try to keep things as visuals, and avoid unnecessary complexity and over explaning with text


## writing better code for readability

1. don't abstract everything references/writing-better-code-for-readability.md
2. use semantic HTML and ARIA roles
3. handle loading states gracefully
4. implement proper error boundaries, basically every feedback should be shown gracefully for the end user and a good log needs to written for dev, no production (not exactly everytime, but making sure it should leak our code implmentations or sensitive info)
5. document complex logic clearly



# Wriing better homes of dashboards
1. first thing, check whether there is any sidebar or navigation menu, if there is your job is not to create another navigation menu in home page of dashboard,
2. neither you're filling everything the application contains in dashboard, 
3. dashboards are ment to show a litle bit of everything, they are not meant to repeat the whole stuff all together.



<!-- 


Hey, you can use tooltips in some places by giving the tooltip icon. You can use cards to gather the right things. I would highly suggest you use collapsibles for some places where you want some things not to be shown, because you don't want to confuse the user suddenly the first time. There should not be too many inputs.

If you feel like some places need a drawer, for example, some questions need to be asked if the user wants to reset his dock or something like that. You can also put frames to gather the right things. You can use the fieldset in some places where you are taking input so that it is all organized. You can use the number field input for the places where you are taking numbers, and the UI of the switch is a little broken with respect to the color, so see if you can fix that thing by taking the inspiration from there.

I'll keep throwing. You can also throw some toast if needed for some places where some action is being made, save or something like that. I put all these things and stitched them together. I'm pasting you all the links https://coss.com/ui/docs/components/tooltip
https://coss.com/ui/docs/components/card
https://coss.com/ui/docs/components/collapsible

https://coss.com/ui/docs/components/drawer

https://coss.com/ui/docs/components/dialog

https://coss.com/ui/docs/components/frame

https://coss.com/ui/docs/components/fieldset

https://coss.com/ui/docs/components/number-field

https://coss.com/ui/docs/components/switch

https://coss.com/ui/docs/components/toast

and use manrope font and it's varients everywhere.

 -->