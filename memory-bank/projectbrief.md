Hi!

My app is called HyperVore

It is made using Nuxt and MongoDB.

The purpose of this project is to display, in the fastest possible way and in the most simple way the best contents from different social medias.
To get from one piece of content to another, people will be able to swipe to the left or right.
Swiping left mean you didn't like the content, swiping right mean you liked it.

In a first step and as an mvp, the focus is given to Youtube, displaying the most viewed videos of each category.
The plan is to add Bluesky, Instagram, and TikTok to the list of content displayed.

The first way to filter is by categories available on Youtube.
The next step is to add a filter by view number, and then another one by Socialmedia, and then another one by number of likes on the content.

The goal is to query the least possible the websites and to use a maximum of the data that was gathered in the MongoDB.
As of now When the server is up, it fetches the best videos of the moment, the ones getting the best traction.
The plan is to make it fetch data every 2 hours from the different social medias cited above.

Each user is able to favorite content and gets access to their favorited content.

Each users likes will be used and stored to later conceive a recommender system that will be able to give advices on the best content for them to watch next.

Their likes will be stored and linked to their accounts.

I’m planning to create a Collections that I’ll name “your hyper place” storage and a way to favorite videos
Swipe left -> unlike, swipe right -> unlike, swipe up -> favorited
