/**
 * Service for fetching restaurants, bars, clubs, tourist and fun places across Ireland
 * Uses Google Places API (or mock data for development/fallback)
 */

export interface Venue {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  type: 'restaurant' | 'tourist' | 'nightclub' | 'bar' | 'fun';
  rating?: number;
  priceLevel?: number; // 1-4
  photoUrl?: string;
  cuisine?: string;
  needsTickets?: boolean;
}

/** Ireland-wide venues: tourist, bars, restaurants, clubs, fun across Dublin, Cork, Galway, Belfast, Killarney, Limerick, Waterford, etc. */
const IRELAND_VENUES: Venue[] = [
  // ========== DUBLIN ==========
  { id: '1', name: 'The Brazen Head', address: '20 Lower Bridge St, Dublin 8', latitude: 53.3444, longitude: -6.2775, type: 'restaurant', rating: 4.5, priceLevel: 2, cuisine: 'Irish pub food', needsTickets: false },
  { id: '2', name: 'Chapter One', address: '18-19 Parnell Square N, Dublin 1', latitude: 53.3544, longitude: -6.2644, type: 'restaurant', rating: 4.8, priceLevel: 4, cuisine: 'Fine dining, Irish', needsTickets: false },
  { id: '3', name: 'The Winding Stair', address: '40 Lower Ormond Quay, Dublin 1', latitude: 53.3461, longitude: -6.2664, type: 'restaurant', rating: 4.6, priceLevel: 3, cuisine: 'Irish, European', needsTickets: false },
  { id: '4', name: 'Trinity College Dublin', address: 'College Green, Dublin 2', latitude: 53.3438, longitude: -6.2546, type: 'tourist', rating: 4.7, needsTickets: true },
  { id: '5', name: 'Dublin Castle', address: 'Dame St, Dublin 2', latitude: 53.3429, longitude: -6.2675, type: 'tourist', rating: 4.6, needsTickets: true },
  { id: '6', name: 'Guinness Storehouse', address: "St James's Gate, Dublin 8", latitude: 53.3418, longitude: -6.2868, type: 'tourist', rating: 4.5, needsTickets: true },
  { id: '7', name: 'Temple Bar', address: 'Temple Bar, Dublin 2', latitude: 53.345, longitude: -6.2636, type: 'tourist', rating: 4.3, needsTickets: false },
  { id: '8', name: 'St. Patrick\'s Cathedral', address: "St Patrick's Close, Dublin 8", latitude: 53.3396, longitude: -6.2714, type: 'tourist', rating: 4.6, needsTickets: true },
  { id: '9', name: 'Kilmainham Gaol', address: 'Inchicore Rd, Dublin 8', latitude: 53.3422, longitude: -6.3097, type: 'tourist', rating: 4.7, needsTickets: true },
  { id: '10', name: 'Phoenix Park', address: 'Phoenix Park, Dublin 8', latitude: 53.3569, longitude: -6.3297, type: 'tourist', rating: 4.8, needsTickets: false },
  { id: '11', name: 'The Long Hall', address: '51 S Great George\'s St, Dublin 2', latitude: 53.3411, longitude: -6.2625, type: 'bar', rating: 4.5, needsTickets: false },
  { id: '12', name: 'The Porterhouse', address: '16-18 Parliament St, Dublin 2', latitude: 53.3444, longitude: -6.2647, type: 'bar', rating: 4.4, needsTickets: false },
  { id: '13', name: 'The Cobblestone', address: '77 King St N, Dublin 7', latitude: 53.3486, longitude: -6.2772, type: 'bar', rating: 4.6, needsTickets: false },
  { id: '14', name: 'Copper Face Jacks', address: '29 Harcourt St, Dublin 2', latitude: 53.3328, longitude: -6.2611, type: 'nightclub', rating: 4.2, needsTickets: true },
  { id: '15', name: 'The Academy', address: '57 Middle Abbey St, Dublin 1', latitude: 53.3481, longitude: -6.2619, type: 'nightclub', rating: 4.3, needsTickets: true },
  { id: '16', name: 'Button Factory', address: 'Curved St, Temple Bar, Dublin 2', latitude: 53.3447, longitude: -6.2639, type: 'fun', rating: 4.5, needsTickets: true },
  { id: '17', name: 'Lane 7', address: 'Dundrum Town Centre, Dublin 16', latitude: 53.2922, longitude: -6.2411, type: 'fun', rating: 4.4, needsTickets: true },
  { id: '18', name: 'Brother Hubbard North', address: '153 Capel St, Dublin 1', latitude: 53.3453, longitude: -6.2658, type: 'restaurant', rating: 4.4, cuisine: 'Brunch, Middle Eastern', needsTickets: false },
  { id: '19', name: 'San Lorenzo\'s', address: 'South Great George\'s St, Dublin 2', latitude: 53.3411, longitude: -6.2625, type: 'restaurant', rating: 4.5, cuisine: 'Italian', needsTickets: false },
  { id: '20', name: 'Kehoe\'s', address: '9 South Anne St, Dublin 2', latitude: 53.3422, longitude: -6.2597, type: 'bar', rating: 4.6, needsTickets: false },
  { id: '21', name: 'O\'Donoghue\'s', address: '15 Merrion Row, Dublin 2', latitude: 53.3397, longitude: -6.2511, type: 'bar', rating: 4.6, needsTickets: false },
  { id: '22', name: 'Wigwam', address: 'Middle Abbey St, Dublin 1', latitude: 53.3481, longitude: -6.2625, type: 'nightclub', rating: 4.3, needsTickets: true },
  { id: '23', name: 'The Pint', address: 'Curved St, Temple Bar, Dublin 2', latitude: 53.3444, longitude: -6.2639, type: 'nightclub', rating: 4.2, needsTickets: true },
  { id: '24', name: 'Sandbox VR', address: 'Dundrum Town Centre, Dublin 16', latitude: 53.2919, longitude: -6.2408, type: 'fun', rating: 4.7, needsTickets: true },
  { id: '25', name: 'Bowling at Dundrum', address: 'Dundrum Town Centre, Dublin 16', latitude: 53.2925, longitude: -6.2417, type: 'fun', rating: 4.3, needsTickets: true },

  // ========== BRAY ==========
  { id: '26', name: 'Bray Bowl', address: 'Florence Rd, Bray, Co. Wicklow', latitude: 53.2014, longitude: -6.0978, type: 'fun', rating: 4.4, needsTickets: true },
  { id: '27', name: 'The Harbour Bar', address: 'Bray Harbour, Bray, Co. Wicklow', latitude: 53.1989, longitude: -6.1011, type: 'bar', rating: 4.6, needsTickets: false },
  { id: '28', name: 'Platform Pizza', address: 'Main St, Bray, Co. Wicklow', latitude: 53.2022, longitude: -6.0989, type: 'restaurant', rating: 4.4, cuisine: 'Pizza, Italian', needsTickets: false },
  { id: '29', name: 'Bray Head', address: 'Bray, Co. Wicklow', latitude: 53.1967, longitude: -6.1033, type: 'tourist', rating: 4.7, needsTickets: false },

  // ========== CORK ==========
  { id: '40', name: 'English Market', address: 'Grand Parade, Cork', latitude: 51.8985, longitude: -8.4756, type: 'tourist', rating: 4.8, needsTickets: false },
  { id: '41', name: 'Blarney Castle', address: 'Blarney, Cork', latitude: 51.9289, longitude: -8.5689, type: 'tourist', rating: 4.6, needsTickets: true },
  { id: '42', name: 'Crawford Art Gallery', address: 'Emmet Pl, Cork', latitude: 51.8998, longitude: -8.4732, type: 'tourist', rating: 4.5, needsTickets: false },
  { id: '43', name: 'Market Lane', address: '5 Oliver Plunkett St, Cork', latitude: 51.8982, longitude: -8.4692, type: 'restaurant', rating: 4.5, cuisine: 'Irish, European', needsTickets: false },
  { id: '44', name: 'Elbow Lane', address: '4 Oliver Plunkett St, Cork', latitude: 51.898, longitude: -8.469, type: 'restaurant', rating: 4.4, cuisine: 'Steakhouse', needsTickets: false },
  { id: '45', name: 'The Oval', address: 'South Main St, Cork', latitude: 51.8975, longitude: -8.4728, type: 'bar', rating: 4.5, needsTickets: false },
  { id: '46', name: 'Rearden\'s', address: '26 Washington St, Cork', latitude: 51.8972, longitude: -8.4744, type: 'bar', rating: 4.3, needsTickets: false },
  { id: '47', name: 'Cypress Avenue', address: 'Caroline St, Cork', latitude: 51.897, longitude: -8.477, type: 'nightclub', rating: 4.2, needsTickets: true },
  { id: '48', name: 'Isaac\'s Restaurant', address: '48 MacCurtain St, Cork', latitude: 51.9022, longitude: -8.4711, type: 'restaurant', rating: 4.5, cuisine: 'Irish, European', needsTickets: false },
  { id: '49', name: 'The Franciscan Well', address: '14 North Mall, Cork', latitude: 51.9014, longitude: -8.4722, type: 'bar', rating: 4.5, needsTickets: false },

  // ========== GALWAY ==========
  { id: '30', name: 'Galway Cathedral', address: 'University Rd, Galway', latitude: 53.2774, longitude: -9.0579, type: 'tourist', rating: 4.7, needsTickets: false },
  { id: '31', name: 'Spanish Arch', address: 'Spanish Parade, Galway', latitude: 53.2694, longitude: -9.0493, type: 'tourist', rating: 4.5, needsTickets: false },
  { id: '32', name: 'Eyre Square', address: 'Eyre Square, Galway', latitude: 53.2744, longitude: -9.0493, type: 'tourist', rating: 4.4, needsTickets: false },
  { id: '33', name: 'Kai Restaurant', address: 'Sea Rd, Galway', latitude: 53.2658, longitude: -9.0611, type: 'restaurant', rating: 4.6, cuisine: 'Irish, seasonal', needsTickets: false },
  { id: '34', name: 'Ard Bia at Nimmos', address: 'Spanish Arch, Galway', latitude: 53.2689, longitude: -9.0492, type: 'restaurant', rating: 4.5, cuisine: 'Irish, Mediterranean', needsTickets: false },
  { id: '35', name: 'Tigh Neachtain', address: '17 Cross St, Galway', latitude: 53.2714, longitude: -9.0511, type: 'bar', rating: 4.6, needsTickets: false },
  { id: '36', name: 'The Quays', address: 'Quay St, Galway', latitude: 53.2703, longitude: -9.0525, type: 'bar', rating: 4.4, needsTickets: false },
  { id: '37', name: 'Halo Nightclub', address: 'Eyre Square, Galway', latitude: 53.2738, longitude: -9.0498, type: 'nightclub', rating: 4.2, needsTickets: true },
  { id: '38', name: 'The Dough Bros', address: '1 Dock Rd, Galway', latitude: 53.2689, longitude: -9.0511, type: 'restaurant', rating: 4.6, cuisine: 'Pizza', needsTickets: false },
  { id: '39', name: 'An Pucan', address: '11 Forster St, Galway', latitude: 53.2722, longitude: -9.0489, type: 'bar', rating: 4.4, needsTickets: false },

  // ========== BELFAST ==========
  { id: '60', name: 'Titanic Belfast', address: '1 Olympic Way, Belfast', latitude: 54.6083, longitude: -5.9097, type: 'tourist', rating: 4.8, needsTickets: true },
  { id: '61', name: 'Crumlin Road Gaol', address: '53-55 Crumlin Rd, Belfast', latitude: 54.6094, longitude: -5.9411, type: 'tourist', rating: 4.7, needsTickets: true },
  { id: '62', name: 'St. George\'s Market', address: 'East Bridge St, Belfast', latitude: 54.5972, longitude: -5.9242, type: 'tourist', rating: 4.6, needsTickets: false },
  { id: '63', name: 'The Crown Liquor Saloon', address: '46 Great Victoria St, Belfast', latitude: 54.5953, longitude: -5.9342, type: 'bar', rating: 4.7, needsTickets: false },
  { id: '64', name: 'Deanes at Queens', address: '1 College Gardens, Belfast', latitude: 54.5844, longitude: -5.9347, type: 'restaurant', rating: 4.5, cuisine: 'Irish, fine dining', needsTickets: false },
  { id: '65', name: 'The Spaniard', address: '3 Skipper St, Belfast', latitude: 54.5964, longitude: -5.9289, type: 'bar', rating: 4.4, needsTickets: false },
  { id: '66', name: 'Thompson\'s Garage', address: '22-26 Donegall St, Belfast', latitude: 54.6003, longitude: -5.9275, type: 'nightclub', rating: 4.3, needsTickets: true },

  // ========== KILLARNEY ==========
  { id: '70', name: 'Killarney National Park', address: 'Killarney, Co. Kerry', latitude: 52.0419, longitude: -9.5056, type: 'tourist', rating: 4.9, needsTickets: false },
  { id: '71', name: 'Muckross House', address: 'Killarney National Park, Killarney', latitude: 52.0167, longitude: -9.4917, type: 'tourist', rating: 4.7, needsTickets: true },
  { id: '72', name: 'Ring of Kerry', address: 'Killarney, Co. Kerry', latitude: 52.0667, longitude: -9.5, type: 'tourist', rating: 4.8, needsTickets: false },
  { id: '73', name: 'The Laurels', address: 'Main St, Killarney', latitude: 52.0594, longitude: -9.5036, type: 'restaurant', rating: 4.5, cuisine: 'Irish', needsTickets: false },
  { id: '74', name: 'O\'Connors Traditional Pub', address: '7 High St, Killarney', latitude: 52.0589, longitude: -9.5039, type: 'bar', rating: 4.6, needsTickets: false },
  { id: '75', name: 'Scott\'s Hotel', address: 'College St, Killarney', latitude: 52.0592, longitude: -9.5042, type: 'bar', rating: 4.3, needsTickets: false },

  // ========== LIMERICK ==========
  { id: '80', name: 'King John\'s Castle', address: 'Nicholas St, Limerick', latitude: 52.6697, longitude: -8.6236, type: 'tourist', rating: 4.6, needsTickets: true },
  { id: '81', name: 'Hunt Museum', address: 'Rutland St, Limerick', latitude: 52.6672, longitude: -8.6253, type: 'tourist', rating: 4.5, needsTickets: true },
  { id: '82', name: 'The Cornstore', address: '19 Thomas St, Limerick', latitude: 52.6653, longitude: -8.6231, type: 'restaurant', rating: 4.4, cuisine: 'Irish, steak', needsTickets: false },
  { id: '83', name: 'Nancy Blake\'s', address: '19 Denmark St, Limerick', latitude: 52.6658, longitude: -8.6242, type: 'bar', rating: 4.5, needsTickets: false },
  { id: '84', name: 'Dolan\'s', address: '3-4 Dock Rd, Limerick', latitude: 52.6633, longitude: -8.6189, type: 'bar', rating: 4.6, needsTickets: false },
  { id: '85', name: 'Treaty City Brewery', address: 'Nicholas St, Limerick', latitude: 52.6689, longitude: -8.6244, type: 'fun', rating: 4.4, needsTickets: false },

  // ========== WATERFORD ==========
  { id: '90', name: 'Waterford Crystal', address: 'The Mall, Waterford', latitude: 52.2593, longitude: -7.1101, type: 'tourist', rating: 4.6, needsTickets: true },
  { id: '91', name: 'Reginald\'s Tower', address: 'The Mall, Waterford', latitude: 52.2597, longitude: -7.1072, type: 'tourist', rating: 4.5, needsTickets: true },
  { id: '92', name: 'La Boheme', address: '2 George\'s St, Waterford', latitude: 52.2592, longitude: -7.1092, type: 'restaurant', rating: 4.5, cuisine: 'French, Irish', needsTickets: false },
  { id: '93', name: 'T&H Doolan\'s', address: '32 George\'s St, Waterford', latitude: 52.2589, longitude: -7.1097, type: 'bar', rating: 4.5, needsTickets: false },

  // ========== KILKENNY ==========
  { id: '100', name: 'Kilkenny Castle', address: 'The Parade, Kilkenny', latitude: 52.6503, longitude: -7.2492, type: 'tourist', rating: 4.8, needsTickets: true },
  { id: '101', name: 'St. Canice\'s Cathedral', address: 'Coach Rd, Kilkenny', latitude: 52.6564, longitude: -7.2572, type: 'tourist', rating: 4.6, needsTickets: true },
  { id: '102', name: 'Rinuccini', address: '1 The Parade, Kilkenny', latitude: 52.6506, longitude: -7.2494, type: 'restaurant', rating: 4.6, cuisine: 'Italian, Irish', needsTickets: false },
  { id: '103', name: 'Kyteler\'s Inn', address: 'St Kieran\'s St, Kilkenny', latitude: 52.6531, longitude: -7.2522, type: 'bar', rating: 4.6, needsTickets: false },
  { id: '104', name: 'Smithwick\'s Experience', address: 'St Francis Abbey Brewery, Kilkenny', latitude: 52.6522, longitude: -7.2508, type: 'fun', rating: 4.5, needsTickets: true },

  // ========== SLIGO ==========
  { id: '110', name: 'Benbulben', address: 'Co. Sligo', latitude: 54.3667, longitude: -8.4833, type: 'tourist', rating: 4.8, needsTickets: false },
  { id: '111', name: 'Sligo Abbey', address: 'Abbey St, Sligo', latitude: 54.2706, longitude: -8.4742, type: 'tourist', rating: 4.5, needsTickets: true },
  { id: '112', name: 'Eala Bhan', address: 'Rockwood Parade, Sligo', latitude: 54.2717, longitude: -8.4769, type: 'restaurant', rating: 4.4, cuisine: 'Irish', needsTickets: false },
  { id: '113', name: 'Hargadon Bros', address: '4 O\'Connell St, Sligo', latitude: 54.2703, longitude: -8.4753, type: 'bar', rating: 4.6, needsTickets: false },

  // ========== DINGLE & WEST ==========
  { id: '120', name: 'Dingle Peninsula', address: 'Dingle, Co. Kerry', latitude: 52.1408, longitude: -10.2689, type: 'tourist', rating: 4.9, needsTickets: false },
  { id: '121', name: 'Dick Mack\'s', address: '47 Green St, Dingle', latitude: 52.1403, longitude: -10.2686, type: 'bar', rating: 4.7, needsTickets: false },
  { id: '122', name: 'Out of the Blue', address: 'The Pier, Dingle', latitude: 52.1397, longitude: -10.2692, type: 'restaurant', rating: 4.6, cuisine: 'Seafood', needsTickets: false },
  { id: '123', name: 'Cliffs of Moher', address: 'Liscannor, Co. Clare', latitude: 52.9719, longitude: -9.4269, type: 'tourist', rating: 4.9, needsTickets: true },
  { id: '124', name: 'Bunratty Castle', address: 'Bunratty, Co. Clare', latitude: 52.6972, longitude: -8.8119, type: 'tourist', rating: 4.6, needsTickets: true },

  // ========== MORE FUN & ENTERTAINMENT ==========
  { id: '130', name: 'Token', address: 'Earlsfort Terrace, Dublin 2', latitude: 53.3347, longitude: -6.2539, type: 'fun', rating: 4.5, needsTickets: false },
  { id: '131', name: 'Archa\'s Karaoke', address: 'South Great George\'s St, Dublin 2', latitude: 53.3414, longitude: -6.2628, type: 'fun', rating: 4.3, needsTickets: true },
  { id: '132', name: 'Jump Zone Trampoline Park', address: 'Ballymount, Dublin 24', latitude: 53.3178, longitude: -6.3689, type: 'fun', rating: 4.5, needsTickets: true },
  { id: '133', name: 'Epic Ireland', address: 'CHQ Building, Dublin 1', latitude: 53.3489, longitude: -6.2511, type: 'tourist', rating: 4.7, needsTickets: true },
  { id: '134', name: 'Bunsen', address: '36 Wexford St, Dublin 2', latitude: 53.3361, longitude: -6.2636, type: 'restaurant', rating: 4.6, cuisine: 'Burgers', needsTickets: false },
  { id: '135', name: 'The Lord Edward', address: '23 Christchurch Pl, Dublin 8', latitude: 53.3431, longitude: -6.2714, type: 'bar', rating: 4.5, needsTickets: false },

  // ========== MORE DUBLIN ==========
  { id: '136', name: 'The Pig\'s Ear', address: '4 Nassau St, Dublin 2', latitude: 53.3422, longitude: -6.2581, type: 'restaurant', rating: 4.5, cuisine: 'Irish contemporary', needsTickets: false },
  { id: '137', name: 'Pichet', address: '14-15 Trinity St, Dublin 2', latitude: 53.3442, longitude: -6.2611, type: 'restaurant', rating: 4.5, cuisine: 'French, Irish', needsTickets: false },
  { id: '138', name: '777', address: 'South William St, Dublin 2', latitude: 53.3425, longitude: -6.2614, type: 'restaurant', rating: 4.4, cuisine: 'Mexican', needsTickets: false },
  { id: '139', name: 'L\'Gueuleton', address: '1 Fade St, Dublin 2', latitude: 53.3428, longitude: -6.2622, type: 'restaurant', rating: 4.5, cuisine: 'French bistro', needsTickets: false },
  { id: '140', name: 'Glas Restaurant', address: 'Chatham St, Dublin 2', latitude: 53.3417, longitude: -6.2597, type: 'restaurant', rating: 4.6, cuisine: 'Irish fine dining', needsTickets: false },
  { id: '141', name: 'The Stag\'s Head', address: '1 Dame Court, Dublin 2', latitude: 53.3436, longitude: -6.2617, type: 'bar', rating: 4.6, needsTickets: false },
  { id: '142', name: 'McDaids', address: '3 Harry St, Dublin 2', latitude: 53.3433, longitude: -6.2606, type: 'bar', rating: 4.5, needsTickets: false },
  { id: '143', name: 'Grogans Castle Lounge', address: '15 South William St, Dublin 2', latitude: 53.3422, longitude: -6.2611, type: 'bar', rating: 4.6, needsTickets: false },
  { id: '144', name: 'The Workman\'s Club', address: '10 Wellington Quay, Dublin 2', latitude: 53.3453, longitude: -6.2653, type: 'nightclub', rating: 4.4, needsTickets: true },
  { id: '145', name: 'Opium', address: '26 Wexford St, Dublin 2', latitude: 53.3358, longitude: -6.2633, type: 'nightclub', rating: 4.2, needsTickets: true },
  { id: '146', name: 'National Museum of Ireland', address: 'Kildare St, Dublin 2', latitude: 53.3403, longitude: -6.2544, type: 'tourist', rating: 4.7, needsTickets: false },
  { id: '147', name: 'National Gallery of Ireland', address: 'Merrion Square W, Dublin 2', latitude: 53.3397, longitude: -6.2522, type: 'tourist', rating: 4.8, needsTickets: false },
  { id: '148', name: 'Christ Church Cathedral', address: 'Christchurch Pl, Dublin 8', latitude: 53.3436, longitude: -6.2711, type: 'tourist', rating: 4.6, needsTickets: true },
  { id: '149', name: 'Ha\'penny Bridge', address: 'Liffey Boardwalk, Dublin 1', latitude: 53.3453, longitude: -6.2631, type: 'tourist', rating: 4.5, needsTickets: false },
  { id: '150', name: 'Howth Head', address: 'Howth, Co. Dublin', latitude: 53.3892, longitude: -6.0656, type: 'tourist', rating: 4.8, needsTickets: false },

  // ========== MORE CORK ==========
  { id: '151', name: 'Jacques Restaurant', address: '23 Oliver Plunkett St, Cork', latitude: 51.8986, longitude: -8.4697, type: 'restaurant', rating: 4.5, cuisine: 'Irish', needsTickets: false },
  { id: '152', name: 'Greenes Restaurant', address: '48 MacCurtain St, Cork', latitude: 51.9025, longitude: -8.4714, type: 'restaurant', rating: 4.6, cuisine: 'Irish, European', needsTickets: false },
  { id: '153', name: 'The Mutton Lane Inn', address: '3 Mutton Lane, Cork', latitude: 51.8989, longitude: -8.4711, type: 'bar', rating: 4.6, needsTickets: false },
  { id: '154', name: 'Sin É', address: '8 Coburg St, Cork', latitude: 51.9011, longitude: -8.4725, type: 'bar', rating: 4.5, needsTickets: false },
  { id: '155', name: 'Cork City Gaol', address: 'Sunday\'s Well Rd, Cork', latitude: 51.8978, longitude: -8.4892, type: 'tourist', rating: 4.6, needsTickets: true },
  { id: '156', name: 'Shandon Bells & Tower', address: 'Church St, Cork', latitude: 51.9028, longitude: -8.4736, type: 'tourist', rating: 4.5, needsTickets: true },
  { id: '157', name: 'Savoy Nightclub', address: 'Patrick St, Cork', latitude: 51.8981, longitude: -8.4717, type: 'nightclub', rating: 4.2, needsTickets: true },

  // ========== MORE GALWAY ==========
  { id: '158', name: 'McDonagh\'s', address: '22 Quay St, Galway', latitude: 53.2697, longitude: -9.0508, type: 'restaurant', rating: 4.6, cuisine: 'Seafood, fish & chips', needsTickets: false },
  { id: '159', name: 'Cava Bodega', address: 'Middle St, Galway', latitude: 53.2711, longitude: -9.0514, type: 'restaurant', rating: 4.5, cuisine: 'Spanish tapas', needsTickets: false },
  { id: '160', name: 'Taaffes Bar', address: '19 Shop St, Galway', latitude: 53.2722, longitude: -9.0511, type: 'bar', rating: 4.5, needsTickets: false },
  { id: '161', name: 'Monroes Live', address: 'Dominick St, Galway', latitude: 53.2742, longitude: -9.0528, type: 'nightclub', rating: 4.3, needsTickets: true },
  { id: '162', name: 'Connemara National Park', address: 'Letterfrack, Co. Galway', latitude: 53.5511, longitude: -9.9333, type: 'tourist', rating: 4.8, needsTickets: true },
  { id: '163', name: 'Kylemore Abbey', address: 'Connemara, Co. Galway', latitude: 53.5586, longitude: -9.8878, type: 'tourist', rating: 4.7, needsTickets: true },
  { id: '164', name: 'Aran Islands', address: 'Inishmore, Co. Galway', latitude: 53.1239, longitude: -9.7097, type: 'tourist', rating: 4.9, needsTickets: false },

  // ========== MORE BELFAST ==========
  { id: '165', name: 'Mourne Seafood Bar', address: '34-36 Bank St, Belfast', latitude: 54.5978, longitude: -5.9303, type: 'restaurant', rating: 4.6, cuisine: 'Seafood', needsTickets: false },
  { id: '166', name: 'Coppi', address: 'St Anne\'s Sq, Belfast', latitude: 54.5986, longitude: -5.9289, type: 'restaurant', rating: 4.5, cuisine: 'Italian', needsTickets: false },
  { id: '167', name: 'The Dirty Onion', address: '3 Hill St, Belfast', latitude: 54.5992, longitude: -5.9297, type: 'bar', rating: 4.5, needsTickets: false },
  { id: '168', name: 'The Duke of York', address: '7-11 Commercial Ct, Belfast', latitude: 54.5994, longitude: -5.9281, type: 'bar', rating: 4.6, needsTickets: false },
  { id: '169', name: 'Belfast City Hall', address: 'Donegall Sq, Belfast', latitude: 54.5967, longitude: -5.9300, type: 'tourist', rating: 4.7, needsTickets: false },
  { id: '170', name: 'Ulster Museum', address: 'Botanic Gardens, Belfast', latitude: 54.5836, longitude: -5.9344, type: 'tourist', rating: 4.6, needsTickets: false },
  { id: '171', name: 'Botanic Gardens', address: 'Stranmillis Rd, Belfast', latitude: 54.5833, longitude: -5.9342, type: 'tourist', rating: 4.7, needsTickets: false },

  // ========== MORE TOURIST & REGIONAL ==========
  { id: '172', name: 'Rock of Cashel', address: 'Cashel, Co. Tipperary', latitude: 52.5203, longitude: -7.8906, type: 'tourist', rating: 4.8, needsTickets: true },
  { id: '173', name: 'Newgrange', address: 'Brú na Bóinne, Co. Meath', latitude: 53.6947, longitude: -6.4753, type: 'tourist', rating: 4.8, needsTickets: true },
  { id: '174', name: 'Glendalough', address: 'Co. Wicklow', latitude: 53.0108, longitude: -6.3272, type: 'tourist', rating: 4.8, needsTickets: true },
  { id: '175', name: 'Powerscourt Estate', address: 'Enniskerry, Co. Wicklow', latitude: 53.1836, longitude: -6.1731, type: 'tourist', rating: 4.7, needsTickets: true },
  { id: '176', name: 'Giant\'s Causeway', address: 'Bushmills, Co. Antrim', latitude: 55.2408, longitude: -6.5117, type: 'tourist', rating: 4.9, needsTickets: true },
  { id: '177', name: 'Carrick-a-Rede Rope Bridge', address: 'Ballintoy, Co. Antrim', latitude: 55.2411, longitude: -6.3339, type: 'tourist', rating: 4.7, needsTickets: true },
  { id: '178', name: 'Skellig Michael', address: 'Portmagee, Co. Kerry', latitude: 51.7711, longitude: -10.5403, type: 'tourist', rating: 4.9, needsTickets: true },
  { id: '179', name: 'Gallagher\'s Boxty House', address: '20 Temple Bar, Dublin 2', latitude: 53.3453, longitude: -6.2636, type: 'restaurant', rating: 4.5, cuisine: 'Irish traditional', needsTickets: false },
  { id: '180', name: 'The Church', address: 'Mary St, Dublin 1', latitude: 53.3494, longitude: -6.2611, type: 'restaurant', rating: 4.4, cuisine: 'Irish, bar food', needsTickets: false },
  { id: '181', name: 'John Kavanagh The Gravediggers', address: '1 Prospect Sq, Dublin 9', latitude: 53.3614, longitude: -6.2564, type: 'bar', rating: 4.7, needsTickets: false },
  { id: '182', name: 'Walshe\'s', address: '6 Stoneybatter, Dublin 7', latitude: 53.3511, longitude: -6.2822, type: 'bar', rating: 4.6, needsTickets: false },
  { id: '183', name: 'Index', address: 'The Button Factory, Dublin 2', latitude: 53.3444, longitude: -6.2639, type: 'nightclub', rating: 4.4, needsTickets: true },

  // ========== RESTAURANTS BY CUISINE ACROSS IRELAND ==========
  { id: '184', name: 'Rasam', address: '59 Glasthule Rd, Dublin', latitude: 53.2878, longitude: -6.1289, type: 'restaurant', rating: 4.5, cuisine: 'Indian', needsTickets: false },
  { id: '185', name: 'Jaipur', address: '41 George\'s St, Dublin 2', latitude: 53.3433, longitude: -6.2611, type: 'restaurant', rating: 4.4, cuisine: 'Indian', needsTickets: false },
  { id: '186', name: 'Dax', address: '23 Pembroke St, Dublin 2', latitude: 53.3378, longitude: -6.2533, type: 'restaurant', rating: 4.6, cuisine: 'French fine dining', needsTickets: false },
  { id: '187', name: 'Yamamori', address: '38-39 Ormond Quay, Dublin 1', latitude: 53.3464, longitude: -6.2656, type: 'restaurant', rating: 4.4, cuisine: 'Japanese', needsTickets: false },
  { id: '188', name: 'Ka Shing', address: '15 Wexford St, Dublin 2', latitude: 53.3364, longitude: -6.2631, type: 'restaurant', rating: 4.3, cuisine: 'Chinese', needsTickets: false },
  { id: '189', name: 'Saba', address: '26-28 Clarendon St, Dublin 2', latitude: 53.3417, longitude: -6.2628, type: 'restaurant', rating: 4.5, cuisine: 'Thai', needsTickets: false },
  { id: '190', name: 'Zaytoon', address: '14 Parliament St, Dublin 2', latitude: 53.3442, longitude: -6.2650, type: 'restaurant', rating: 4.4, cuisine: 'Middle Eastern', needsTickets: false },
  { id: '191', name: 'Klaw', address: '6 Crown Alley, Dublin 2', latitude: 53.3450, longitude: -6.2636, type: 'restaurant', rating: 4.5, cuisine: 'Seafood', needsTickets: false },
  { id: '192', name: 'Hang Dai', address: '20 Camden St, Dublin 2', latitude: 53.3356, longitude: -6.2644, type: 'restaurant', rating: 4.4, cuisine: 'Chinese', needsTickets: false },
  { id: '193', name: 'Dosa Diner', address: 'South William St, Dublin 2', latitude: 53.3422, longitude: -6.2614, type: 'restaurant', rating: 4.3, cuisine: 'Indian', needsTickets: false },
  { id: '194', name: 'Cafe Paradiso', address: '16 Lancaster Quay, Cork', latitude: 51.8978, longitude: -8.4736, type: 'restaurant', rating: 4.6, cuisine: 'Vegetarian, Mediterranean', needsTickets: false },
  { id: '195', name: 'Ichigo Ichie', address: '5 Fenn\'s Quay, Cork', latitude: 51.8989, longitude: -8.4703, type: 'restaurant', rating: 4.7, cuisine: 'Japanese', needsTickets: false },
  { id: '196', name: 'The Ambassador', address: 'Cook St, Cork', latitude: 51.8992, longitude: -8.4714, type: 'restaurant', rating: 4.3, cuisine: 'Chinese', needsTickets: false },
  { id: '197', name: 'India Gate', address: '15 Oliver Plunkett St, Cork', latitude: 51.8983, longitude: -8.4694, type: 'restaurant', rating: 4.4, cuisine: 'Indian', needsTickets: false },
  { id: '198', name: 'Wa Café', address: '3 Middle St, Galway', latitude: 53.2714, longitude: -9.0517, type: 'restaurant', rating: 4.5, cuisine: 'Japanese', needsTickets: false },
  { id: '199', name: 'Aniar', address: '53 Lower Dominick St, Galway', latitude: 53.2742, longitude: -9.0525, type: 'restaurant', rating: 4.7, cuisine: 'Irish, fine dining', needsTickets: false },
  { id: '200', name: 'The India Restaurant', address: '38 Eyre Square, Galway', latitude: 53.2739, longitude: -9.0497, type: 'restaurant', rating: 4.4, cuisine: 'Indian', needsTickets: false },
  { id: '201', name: 'Buddha Bar', address: '80 Donegall St, Belfast', latitude: 54.6006, longitude: -5.9281, type: 'restaurant', rating: 4.4, cuisine: 'Asian, Thai', needsTickets: false },
  { id: '202', name: 'Deanes EIPIC', address: '28-40 Howard St, Belfast', latitude: 54.5961, longitude: -5.9314, type: 'restaurant', rating: 4.7, cuisine: 'Irish fine dining', needsTickets: false },
  { id: '203', name: 'Bollywood', address: 'Great Victoria St, Belfast', latitude: 54.5958, longitude: -5.9339, type: 'restaurant', rating: 4.3, cuisine: 'Indian', needsTickets: false },
  { id: '204', name: 'The Boxty House', address: 'Dame St, Dublin 2', latitude: 53.3442, longitude: -6.2656, type: 'restaurant', rating: 4.5, cuisine: 'Irish traditional', needsTickets: false },
  { id: '205', name: 'Da Mirco', address: 'Ballsbridge, Dublin 4', latitude: 53.3242, longitude: -6.2333, type: 'restaurant', rating: 4.6, cuisine: 'Italian', needsTickets: false },
  { id: '206', name: 'Shanahan\'s on the Green', address: '119 St Stephen\'s Green, Dublin 2', latitude: 53.3389, longitude: -6.2597, type: 'restaurant', rating: 4.7, cuisine: 'Steakhouse, Irish', needsTickets: false },
  { id: '207', name: 'The Oak Room', address: 'Adare Manor, Co. Limerick', latitude: 52.5653, longitude: -8.7872, type: 'restaurant', rating: 4.8, cuisine: 'Irish fine dining', needsTickets: false },
  { id: '208', name: 'Fishy Fishy', address: 'Crane Lane, Kinsale, Cork', latitude: 51.7064, longitude: -8.5236, type: 'restaurant', rating: 4.6, cuisine: 'Seafood', needsTickets: false },
  { id: '209', name: 'An Port Mór', address: 'Market St, Westport, Co. Mayo', latitude: 53.7992, longitude: -9.5228, type: 'restaurant', rating: 4.5, cuisine: 'Irish, seafood', needsTickets: false },
  { id: '210', name: 'Poppadom', address: '2 Pier Rd, Athlone, Co. Westmeath', latitude: 53.4228, longitude: -7.9417, type: 'restaurant', rating: 4.4, cuisine: 'Indian', needsTickets: false },

  // ========== MORE RESTAURANTS BY CUISINE (All cuisines) ==========
  { id: '211', name: 'Copper + Straw', address: 'Blackrock Market, Dublin', latitude: 53.3011, longitude: -6.1789, type: 'restaurant', rating: 4.5, cuisine: 'Brunch, café', needsTickets: false },
  { id: '212', name: 'Meet Me in the Morning', address: 'Pleasants St, Dublin 8', latitude: 53.3389, longitude: -6.2689, type: 'restaurant', rating: 4.5, cuisine: 'Brunch', needsTickets: false },
  { id: '213', name: 'Bobo\'s Burgers', address: '82 Queen St, Dublin 7', latitude: 53.3492, longitude: -6.2789, type: 'restaurant', rating: 4.4, cuisine: 'Burgers', needsTickets: false },
  { id: '214', name: 'Wowburger', address: 'South William St, Dublin 2', latitude: 53.3425, longitude: -6.2617, type: 'restaurant', rating: 4.3, cuisine: 'Burgers', needsTickets: false },
  { id: '215', name: 'Good World Chinese', address: '18 South Great George\'s St, Dublin 2', latitude: 53.3414, longitude: -6.2628, type: 'restaurant', rating: 4.3, cuisine: 'Chinese', needsTickets: false },
  { id: '216', name: 'Lee\'s Charming Noodles', address: '18 Wicklow St, Dublin 2', latitude: 53.3422, longitude: -6.2603, type: 'restaurant', rating: 4.5, cuisine: 'Chinese', needsTickets: false },
  { id: '217', name: 'Saba To Go', address: 'Baggot St, Dublin 2', latitude: 53.3336, longitude: -6.2544, type: 'restaurant', rating: 4.4, cuisine: 'Thai', needsTickets: false },
  { id: '218', name: 'Koh', address: '1-2 Merrion Row, Dublin 2', latitude: 53.3397, longitude: -6.2514, type: 'restaurant', rating: 4.5, cuisine: 'Thai, Asian', needsTickets: false },
  { id: '219', name: 'Musashi', address: '15 Capel St, Dublin 1', latitude: 53.3456, longitude: -6.2661, type: 'restaurant', rating: 4.4, cuisine: 'Japanese', needsTickets: false },
  { id: '220', name: 'Zaza', address: 'Dame Lane, Dublin 2', latitude: 53.3436, longitude: -6.2636, type: 'restaurant', rating: 4.5, cuisine: 'Middle Eastern', needsTickets: false },
  { id: '221', name: 'Umi Falafel', address: '13 Dame St, Dublin 2', latitude: 53.3442, longitude: -6.2653, type: 'restaurant', rating: 4.3, cuisine: 'Middle Eastern, Vegetarian', needsTickets: false },
  { id: '222', name: 'Tang', address: '68-70 Dame St, Dublin 2', latitude: 53.3444, longitude: -6.2664, type: 'restaurant', rating: 4.4, cuisine: 'Chinese', needsTickets: false },
  { id: '223', name: 'Barcelona Tavern', address: '42 Drury St, Dublin 2', latitude: 53.3428, longitude: -6.2625, type: 'restaurant', rating: 4.5, cuisine: 'Spanish tapas', needsTickets: false },
  { id: '224', name: 'Las Tapas de Lola', address: '12 Wexford St, Dublin 2', latitude: 53.3361, longitude: -6.2639, type: 'restaurant', rating: 4.5, cuisine: 'Spanish', needsTickets: false },
  { id: '225', name: 'Fade Street Social', address: '4-6 Fade St, Dublin 2', latitude: 53.3428, longitude: -6.2622, type: 'restaurant', rating: 4.5, cuisine: 'Irish, tapas', needsTickets: false },
  { id: '226', name: 'Cornucopia', address: '19-20 Wicklow St, Dublin 2', latitude: 53.3422, longitude: -6.2606, type: 'restaurant', rating: 4.5, cuisine: 'Vegetarian', needsTickets: false },
  { id: '227', name: 'Govinda\'s', address: '4 Aungier St, Dublin 2', latitude: 53.3403, longitude: -6.2642, type: 'restaurant', rating: 4.3, cuisine: 'Vegetarian, Indian', needsTickets: false },
  { id: '228', name: 'FX Buckley', address: '1 Crow St, Dublin 2', latitude: 53.3447, longitude: -6.2639, type: 'restaurant', rating: 4.6, cuisine: 'Steakhouse', needsTickets: false },
  { id: '229', name: 'Featherblade', address: '51 Dawson St, Dublin 2', latitude: 53.3411, longitude: -6.2589, type: 'restaurant', rating: 4.5, cuisine: 'Steakhouse', needsTickets: false },
  { id: '230', name: 'Boco', address: 'East Essex St, Dublin 2', latitude: 53.3453, longitude: -6.2642, type: 'restaurant', rating: 4.4, cuisine: 'Italian', needsTickets: false },
  { id: '231', name: 'Dunne & Crescenzi', address: 'South Frederick St, Dublin 2', latitude: 53.3417, longitude: -6.2586, type: 'restaurant', rating: 4.5, cuisine: 'Italian', needsTickets: false },
  { id: '232', name: 'Bottega Toffoli', address: 'Powerscourt Centre, Dublin 2', latitude: 53.3422, longitude: -6.2611, type: 'restaurant', rating: 4.5, cuisine: 'Italian', needsTickets: false },
  { id: '233', name: 'Bread 41', address: '41 Pearse St, Dublin 2', latitude: 53.3436, longitude: -6.2511, type: 'restaurant', rating: 4.6, cuisine: 'Brunch, bakery', needsTickets: false },
  { id: '234', name: 'Eatyard', address: 'South Richmond St, Dublin 2', latitude: 53.3367, longitude: -6.2658, type: 'restaurant', rating: 4.4, cuisine: 'Street food, Asian', needsTickets: false },
  { id: '235', name: 'Chameleon', address: '1 Fade St, Dublin 2', latitude: 53.3428, longitude: -6.2622, type: 'restaurant', rating: 4.5, cuisine: 'Indonesian', needsTickets: false },
  { id: '236', name: 'Chop House', address: '2 Shelbourne Rd, Dublin 4', latitude: 53.3264, longitude: -6.2411, type: 'restaurant', rating: 4.6, cuisine: 'Steakhouse', needsTickets: false },
  { id: '237', name: 'Lemon Crepe & Coffee', address: 'South William St, Dublin 2', latitude: 53.3422, longitude: -6.2614, type: 'restaurant', rating: 4.4, cuisine: 'Brunch, café', needsTickets: false },
  { id: '238', name: 'Masa', address: '13 Lower Baggot St, Dublin 2', latitude: 53.3342, longitude: -6.2553, type: 'restaurant', rating: 4.5, cuisine: 'Mexican', needsTickets: false },
  { id: '239', name: '777 Tacos', address: 'South William St, Dublin 2', latitude: 53.3425, longitude: -6.2614, type: 'restaurant', rating: 4.4, cuisine: 'Mexican', needsTickets: false },
  { id: '240', name: 'The Green Hen', address: '33 Exchequer St, Dublin 2', latitude: 53.3425, longitude: -6.2622, type: 'restaurant', rating: 4.5, cuisine: 'French bistro', needsTickets: false },
  { id: '241', name: 'Banyi Japanese', address: '14 Lower Baggot St, Dublin 2', latitude: 53.3344, longitude: -6.2556, type: 'restaurant', rating: 4.4, cuisine: 'Japanese', needsTickets: false },
  { id: '242', name: 'Sprezzatura', address: '1-2 Camden Market, Dublin 2', latitude: 53.3358, longitude: -6.2647, type: 'restaurant', rating: 4.5, cuisine: 'Italian', needsTickets: false },
  { id: '243', name: 'Pi Pizza', address: '51 Camden St, Dublin 2', latitude: 53.3356, longitude: -6.2644, type: 'restaurant', rating: 4.4, cuisine: 'Pizza', needsTickets: false },
  { id: '244', name: 'Paulie\'s Pizza', address: '60 Upper Clanbrassil St, Dublin 8', latitude: 53.3353, longitude: -6.2772, type: 'restaurant', rating: 4.6, cuisine: 'Pizza', needsTickets: false },
  { id: '245', name: 'Boco East', address: 'East Essex St, Dublin 2', latitude: 53.3453, longitude: -6.2642, type: 'restaurant', rating: 4.4, cuisine: 'Pizza, Italian', needsTickets: false },
  { id: '246', name: 'Kish', address: '30 Mespil Rd, Dublin 4', latitude: 53.3311, longitude: -6.2511, type: 'restaurant', rating: 4.6, cuisine: 'Seafood', needsTickets: false },
  { id: '247', name: 'Nolita', address: 'South William St, Dublin 2', latitude: 53.3422, longitude: -6.2611, type: 'restaurant', rating: 4.5, cuisine: 'Italian', needsTickets: false },
  { id: '248', name: 'Tribecca', address: '44 Lower Baggot St, Dublin 2', latitude: 53.3339, longitude: -6.2558, type: 'restaurant', rating: 4.5, cuisine: 'Irish, steak', needsTickets: false },
  { id: '249', name: 'Temple Bar Food Market', address: 'Meeting House Square, Dublin 2', latitude: 53.3450, longitude: -6.2636, type: 'restaurant', rating: 4.4, cuisine: 'Street food', needsTickets: false },
  { id: '250', name: 'Mackenzie\'s', address: 'Dame Lane, Dublin 2', latitude: 53.3436, longitude: -6.2636, type: 'restaurant', rating: 4.4, cuisine: 'Irish', needsTickets: false },
  { id: '251', name: 'Tadka House', address: 'Clarendon St, Dublin 2', latitude: 53.3417, longitude: -6.2628, type: 'restaurant', rating: 4.3, cuisine: 'Indian', needsTickets: false },
  { id: '252', name: 'Spice of India', address: 'George\'s St, Cork', latitude: 51.8986, longitude: -8.4703, type: 'restaurant', rating: 4.4, cuisine: 'Indian', needsTickets: false },
  { id: '253', name: 'Cafe Gusto', address: 'O\'Connell St, Limerick', latitude: 52.6642, longitude: -8.6247, type: 'restaurant', rating: 4.4, cuisine: 'Brunch, café', needsTickets: false },
  { id: '254', name: 'La Cucina', address: 'High St, Galway', latitude: 53.2722, longitude: -9.0514, type: 'restaurant', rating: 4.5, cuisine: 'Italian', needsTickets: false },
  { id: '255', name: 'Kai Café', address: 'Sea Rd, Galway', latitude: 53.2658, longitude: -9.0611, type: 'restaurant', rating: 4.5, cuisine: 'Brunch', needsTickets: false },
  { id: '256', name: 'Buddha Bar Belfast', address: '80 Donegall St, Belfast', latitude: 54.6006, longitude: -5.9281, type: 'restaurant', rating: 4.4, cuisine: 'Asian, Thai', needsTickets: false },
  { id: '257', name: 'Mourne Seafood Bar', address: '34-36 Bank St, Belfast', latitude: 54.5978, longitude: -5.9303, type: 'restaurant', rating: 4.6, cuisine: 'Seafood', needsTickets: false },
  { id: '258', name: 'The Brunch Club', address: 'Dublin 2', latitude: 53.3408, longitude: -6.2611, type: 'restaurant', rating: 4.4, cuisine: 'Brunch', needsTickets: false },
  { id: '259', name: 'Mediterranean Kitchen', address: 'Rathmines Rd, Dublin 6', latitude: 53.3203, longitude: -6.2675, type: 'restaurant', rating: 4.4, cuisine: 'Mediterranean', needsTickets: false },
  { id: '260', name: 'Saba Clarendon', address: 'Clarendon St, Dublin 2', latitude: 53.3417, longitude: -6.2628, type: 'restaurant', rating: 4.5, cuisine: 'Thai', needsTickets: false },
];

export const placesService = {
  /**
   * Fetch venues across all of Ireland (restaurants, bars, clubs, tourist, fun)
   */
  async getVenues(
    type?: 'restaurant' | 'tourist' | 'bar' | 'nightclub' | 'club' | 'fun'
  ): Promise<Venue[]> {
    await new Promise((resolve) => setTimeout(resolve, 300));

    if (type) {
      const filterType = type === 'club' ? 'nightclub' : type;
      return IRELAND_VENUES.filter((venue) => venue.type === filterType);
    }

    return IRELAND_VENUES;
  },

  /**
   * Find a venue by id
   */
  getVenueById(id: string): Venue | undefined {
    return IRELAND_VENUES.find((v) => v.id === id);
  },

  /**
   * Find a venue by name (for shared place lookups)
   */
  getVenueByName(name: string): Venue | undefined {
    const q = name.trim().toLowerCase();
    return IRELAND_VENUES.find(
      (v) =>
        v.name.toLowerCase().includes(q) || q.includes(v.name.toLowerCase())
    );
  },

  /**
   * Search venues by name or address across Ireland
   */
  async searchVenues(query: string): Promise<Venue[]> {
    await new Promise((resolve) => setTimeout(resolve, 200));

    const lowerQuery = query.toLowerCase();
    return IRELAND_VENUES.filter(
      (venue) =>
        venue.name.toLowerCase().includes(lowerQuery) ||
        venue.address.toLowerCase().includes(lowerQuery)
    );
  },

  /**
   * Get restaurants filtered by cuisine (when restaurant tab is selected)
   */
  getRestaurantsByCuisine(cuisine?: string): Venue[] {
    const restaurants = IRELAND_VENUES.filter((v) => v.type === 'restaurant');
    if (!cuisine || cuisine.toLowerCase() === 'all') return restaurants;
    const q = cuisine.toLowerCase();
    return restaurants.filter((v) =>
      (v.cuisine || '').toLowerCase().includes(q)
    );
  },

  /** Available cuisine filter options (from restaurant data across Ireland) */
  getAvailableCuisines(): string[] {
    const seen = new Set<string>();
    const cuisines: string[] = [];
    const map: Record<string, string> = {
      irish: 'Irish',
      italian: 'Italian',
      pizza: 'Pizza',
      seafood: 'Seafood',
      mexican: 'Mexican',
      french: 'French',
      spanish: 'Spanish',
      burgers: 'Burgers',
      steakhouse: 'Steakhouse',
      steak: 'Steakhouse',
      asian: 'Asian',
      indian: 'Indian',
      chinese: 'Chinese',
      thai: 'Thai',
      japanese: 'Japanese',
      mediterranean: 'Mediterranean',
      middle: 'Middle Eastern',
      brunch: 'Brunch',
      fine: 'Fine Dining',
      vegetarian: 'Vegetarian',
      café: 'Café',
      bakery: 'Bakery',
      tapas: 'Tapas',
      indonesian: 'Indonesian',
      street: 'Street Food',
    };
    IRELAND_VENUES.filter((v) => v.type === 'restaurant').forEach((r) => {
      const c = (r.cuisine || '').toLowerCase();
      Object.entries(map).forEach(([key, label]) => {
        if (c.includes(key) && !seen.has(label)) {
          seen.add(label);
          cuisines.push(label);
        }
      });
    });
    return ['All', ...cuisines.sort((a, b) => (a === 'All' ? -1 : a.localeCompare(b)))];
  },
};
