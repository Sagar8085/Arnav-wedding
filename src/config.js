// All wedding data lives here. Edit this file to change names, dates, photos or music.

export const WEDDING = {
  // Google Maps link shared by the family
  mapsUrl: 'https://maps.app.goo.gl/v5ePQWBJy9Xx4GSC7?g_st=ic',

  // Google Calendar event (times in UTC: 7:00 PM IST = 13:30 UTC)
  calendar: {
    title: 'Arnav & Anisha Wedding',
    start: '20270119T133000Z',
    end: '20270119T183000Z',
    details: 'With the blessings of our families, we invite you to celebrate this special occasion with us.',
    location: 'Hotel Ichchha Ltd.',
  },

  // Photos: drop files into /public/photos with these names.
  // Until a file exists, a decorative placeholder is shown instead.
  photos: {
    couple: '/photos/couple-1.jpeg',
    // Gallery slider (auto-slides top to bottom). Add or remove files here.
    gallery: [
      '/photos/couple-2.jpeg',
      '/photos/couple-1.jpeg',
      '/photos/couple-3.jpeg',
      '/photos/couple-4.jpeg',
    ],
    venue: '/photos/venue.jpg',
    deity: '/photos/ganesha.png',
  },

  // Golden Ganesh animation shown in the intro medallion and blessing card
  ganeshVideo: '/golden_ganesh_animation.mp4',

  // Background music (Ganesh mantra). If the file is missing,
  // a soft generated raga melody plays instead.
  music: '/ganesh-mantra.mp3',
}
