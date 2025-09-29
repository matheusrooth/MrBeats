/**
 * Data.js - MR.Beats data with audio sources
 * Contains placeholder and demo beats for the library
 */

const beats = [
    {
        id: "clowninem",
        title: "Clowninem",
        artist: "Mr Beats",
        bpm: null,
        genre: "trap",
        tags: ["funny", "goofy", "clown"],
        src: "./assets/audio/clowninem.mp3",
        cover: "/assets/covers/clowninem.jpg",
        duration: 72,
        downloadable: true,
        createdAt: "2025-01-26T10:00:00Z"
    },
    {
        id: "beat-001",
        title: "Dark Nights",
        artist: "Producer Mike",
        genre: "drill",
        bpm: 140,
        src: "/assets/audio/dark-nights.mp3",
        cover: "/assets/covers/dark-nights.jpg",
        duration: 180 // seconds
    },
    {
        id: "beat-002",
        title: "Golden Era",
        artist: "Beat Master",
        genre: "90s-hip-hop",
        bpm: 95,
        src: "/assets/audio/golden-era.mp3",
        cover: "/assets/covers/golden-era.jpg",
        duration: 165
    },
    {
        id: "beat-003",
        title: "Street Dreams",
        artist: "Urban Sounds",
        genre: "trap",
        bpm: 150,
        src: "/assets/audio/street-dreams.mp3",
        cover: "/assets/covers/street-dreams.jpg",
        duration: 195
    },
    {
        id: "beat-004",
        title: "Classic Vibes",
        artist: "Old School Pro",
        genre: "old-school",
        bpm: 88,
        src: "/assets/audio/classic-vibes.mp3",
        cover: "/assets/covers/classic-vibes.jpg",
        duration: 210
    },
    {
        id: "beat-005",
        title: "Hard Kicks",
        artist: "Boom Producer",
        genre: "boom-bap",
        bpm: 92,
        src: "/assets/audio/hard-kicks.mp3",
        cover: "/assets/covers/hard-kicks.jpg",
        duration: 175
    },
    {
        id: "beat-006",
        title: "City Lights",
        artist: "Night Beats",
        genre: "drill",
        bpm: 145,
        src: "/assets/audio/city-lights.mp3",
        cover: "/assets/covers/city-lights.jpg",
        duration: 188
    },
    {
        id: "beat-007",
        title: "Retro Flow",
        artist: "Vintage Vibes",
        genre: "90s-hip-hop",
        bpm: 98,
        src: "/assets/audio/retro-flow.mp3",
        cover: "/assets/covers/retro-flow.jpg",
        duration: 155
    },
    {
        id: "beat-008",
        title: "Bass Heavy",
        artist: "Trap King",
        genre: "trap",
        bpm: 155,
        src: "/assets/audio/bass-heavy.mp3",
        cover: "/assets/covers/bass-heavy.jpg",
        duration: 200
    },
    {
        id: "beat-009",
        title: "Smooth Jazz",
        artist: "Chill Producer",
        genre: "old-school",
        bpm: 85,
        src: "/assets/audio/smooth-jazz.mp3",
        cover: "/assets/covers/smooth-jazz.jpg",
        duration: 220
    },
    {
        id: "beat-010",
        title: "Raw Energy",
        artist: "Beat Maker",
        genre: "boom-bap",
        bpm: 96,
        src: "/assets/audio/raw-energy.mp3",
        cover: "/assets/covers/raw-energy.jpg",
        duration: 168
    },
    {
        id: "beat-011",
        title: "Underground",
        artist: "Street Sounds",
        genre: "drill",
        bpm: 138,
        src: "/assets/audio/underground.mp3",
        cover: "/assets/covers/underground.jpg",
        duration: 192
    },
    {
        id: "beat-012",
        title: "Nostalgic",
        artist: "Time Machine",
        genre: "90s-hip-hop",
        bpm: 93,
        src: "/assets/audio/nostalgic.mp3",
        cover: "/assets/covers/nostalgic.jpg",
        duration: 178
    },
    {
        id: "beat-013",
        title: "Future Trap",
        artist: "Next Gen",
        genre: "trap",
        bpm: 160,
        src: "/assets/audio/future-trap.mp3",
        cover: "/assets/covers/future-trap.jpg",
        duration: 185
    },
    {
        id: "beat-014",
        title: "Vinyl Memories",
        artist: "Retro King",
        genre: "old-school",
        bpm: 82,
        src: "/assets/audio/vinyl-memories.mp3",
        cover: "/assets/covers/vinyl-memories.jpg",
        duration: 205
    },
    {
        id: "beat-015",
        title: "Concrete Jungle",
        artist: "Urban Legend",
        genre: "boom-bap",
        bpm: 94,
        src: "/assets/audio/concrete-jungle.mp3",
        cover: "/assets/covers/concrete-jungle.jpg",
        duration: 172
    }
];

// Genre mapping for display
const genreMap = {
    'drill': 'Drill',
    '90s-hip-hop': '90s Hip Hop',
    'trap': 'Trap',
    'old-school': 'Old School',
    'boom-bap': 'Boom Bap'
};

// Top 20 genres for carousel
const TOP_GENRES = [
    // (befintliga 10 – behåll ordningen)
    { id: "trap",        label: "Trap",        aliases: ["808 Trap","Melodic Trap"] },
    { id: "drill",       label: "Drill",       aliases: ["UK Drill","NY Drill","Chicago Drill"] },
    { id: "afrobeats",   label: "Afrobeats",   aliases: ["Afrobeat","Afro-Fusion"] },
    { id: "amapiano",    label: "Amapiano",    aliases: [] },
    { id: "reggaeton",   label: "Reggaeton",   aliases: ["Latin Trap","Dembow"] },
    { id: "jersey-club", label: "Jersey Club", aliases: [] },
    { id: "phonk",       label: "Phonk",       aliases: ["Memphis"] },
    { id: "lofi",        label: "Lo-Fi",       aliases: ["Chillhop","Study Beats"] },
    { id: "rnb",         label: "R&B",         aliases: ["Neo-Soul"] },
    { id: "pop-rap",     label: "Pop Rap",     aliases: [] },

    // (+) Nya 10
    { id: "boom-bap",    label: "Boom Bap",    aliases: ["Golden Era","90s Hip-Hop"] },
    { id: "old-school",  label: "Old School",  aliases: [] },
    { id: "jazz-rap",    label: "Jazz Rap",    aliases: ["Jazz Hop"] },
    { id: "soulful",     label: "Soulful",     aliases: ["Sampled"] },
    { id: "dancehall",   label: "Dancehall",   aliases: [] },
    { id: "uk-garage",   label: "UK Garage",   aliases: ["UKG"] },
    { id: "house",       label: "House",       aliases: ["Deep House"] },
    { id: "grime",       label: "Grime",       aliases: ["140"] },
    { id: "dnb",         label: "Drum & Bass", aliases: ["DnB"] },
    { id: "future-bass", label: "Future Bass", aliases: [] },
];

/**
 * Genre normalization - maps aliases to genre IDs
 */
function normalizeGenre(searchTerm) {
    if (!searchTerm) return null;
    
    const term = searchTerm.toLowerCase().trim();
    
    // Check direct ID match first
    const directMatch = TOP_GENRES.find(g => g.id.toLowerCase() === term);
    if (directMatch) return directMatch.id;
    
    // Check label match
    const labelMatch = TOP_GENRES.find(g => g.label.toLowerCase() === term);
    if (labelMatch) return labelMatch.id;
    
    // Check aliases
    const aliasMatch = TOP_GENRES.find(g => 
        g.aliases && g.aliases.some(alias => alias.toLowerCase() === term)
    );
    if (aliasMatch) return aliasMatch.id;
    
    return null;
}

/**
 * BeatsData class - Manages MR.Beats data and operations
 */
class BeatsData {
    constructor() {
        this.beats = beats;
        this.genreMap = genreMap;
    }

    getBeatById(id) {
        return this.beats.find(beat => beat.id === id);
    }

    getBeatsByGenre(genre) {
        return genre === 'all' ? this.beats : this.beats.filter(beat => beat.genre === genre);
    }

    searchBeats(query) {
        if (!query) return this.beats;
        
        const lowerQuery = query.toLowerCase();
        return this.beats.filter(beat => 
            beat.title.toLowerCase().includes(lowerQuery) ||
            beat.artist.toLowerCase().includes(lowerQuery) ||
            beat.genre.toLowerCase().includes(lowerQuery)
        );
    }

    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    getGenreDisplayName(genre) {
        return this.genreMap[genre] || genre;
    }

    getAllBeats() {
        return this.beats;
    }

    getGenres() {
        return Object.keys(this.genreMap);
    }

    normalizeGenre(searchTerm) {
        return normalizeGenre(searchTerm);
    }
}

// Export to global scope
window.BeatsData = BeatsData;
window.TOP_GENRES = TOP_GENRES;
window.normalizeGenre = normalizeGenre;