import { siteMedia } from "@/lib/site-media";

export type BookCategory =
	| "programming"
	| "mvp"
	| "self-help"
	| "history"
	| "strategy"
	| "science"
	| "business";

export type Book = {
	title: string;
	author: string;
	cover: string | null;
	progress: number;
	category: BookCategory;
};

export const bookCategories: { key: BookCategory; label: string }[] = [
	{ key: "mvp", label: "MVP" },
	{ key: "programming", label: "Code" },
	{ key: "business", label: "Biz" },
	{ key: "strategy", label: "Strat" },
	{ key: "self-help", label: "Self" },
	{ key: "science", label: "Sci" },
	{ key: "history", label: "History" },
];

export const books: Book[] = [
	{
		title: "Towards Light: A Philosophy of Life and Architecture",
		author: "Tadao Ando",
		cover: siteMedia("/books/towardslight.png"),
		progress: 0,
		category: "self-help",
	},
	{
		title: "The Hitchhiker's Guide to Agentic AI",
		author: "Haggai Roitman",
		cover: siteMedia("/books/hitchhikersagenticai.png"),
		progress: 0,
		category: "programming",
	},
	{
		title: "Cosmos: A Personal Voyage",
		author: "Carl Sagan",
		cover: siteMedia("/books/cosmos.png"),
		progress: 100,
		category: "science",
	},
	{
		title: "The 48 Laws of Power",
		author: "Robert Greene",
		cover: siteMedia("/books/48laws.png"),
		progress: 100,
		category: "mvp",
	},
	{
		title: "The 33 Strategies of War",
		author: "Robert Greene",
		cover: siteMedia("/books/33strategies.png"),
		progress: 100,
		category: "mvp",
	},
	{
		title: "Mastery",
		author: "Robert Greene",
		cover: siteMedia("/books/mastery.png"),
		progress: 100,
		category: "mvp",
	},
	{
		title: "The Art of Seduction",
		author: "Robert Greene",
		cover: siteMedia("/books/seduction.png"),
		progress: 100,
		category: "mvp",
	},
	{
		title: "Fathers and Sons",
		author: "Ivan Turgenev",
		cover: siteMedia("/books/fatherssons.png"),
		progress: 100,
		category: "history",
	},
	{
		title: "Confessions of an Economic Hit Man",
		author: "John Perkins",
		cover: siteMedia("/books/confessions.png"),
		progress: 100,
		category: "history",
	},
	{
		title: "The 50th Law",
		author: "Robert Greene",
		cover: siteMedia("/books/50thlaw.png"),
		progress: 100,
		category: "mvp",
	},
	{
		title: "Sapiens",
		author: "Yuval Noah Harari",
		cover: siteMedia("/books/sapiens.png"),
		progress: 100,
		category: "history",
	},
	{
		title: "The Art of War",
		author: "Sun Tzu",
		cover: siteMedia("/books/artofwar.png"),
		progress: 100,
		category: "strategy",
	},
	{
		title: "The Daily Laws",
		author: "Robert Greene",
		cover: siteMedia("/books/thedailylaws.png"),
		progress: 100,
		category: "mvp",
	},
	{
		title: "Outliers",
		author: "Gladwell Malcolm",
		cover: siteMedia("/books/outliers.png"),
		progress: 100,
		category: "business",
	},
	{
		title: "How To Win Friends and Influence People",
		author: "Dale Carnegie",
		cover: siteMedia("/books/winfriends.png"),
		progress: 100,
		category: "self-help",
	},
	{
		title: "The Laws of Human Nature",
		author: "Robert Greene",
		cover: siteMedia("/books/humannature.png"),
		progress: 100,
		category: "mvp",
	},
	{
		title: "Superintelligence",
		author: "Nick Bostrom",
		cover: siteMedia("/books/superintelligence.png"),
		progress: 100,
		category: "science",
	},
	{
		title: "Atomic Habits",
		author: "James Clear",
		cover: siteMedia("/books/atomichabits.png"),
		progress: 100,
		category: "self-help",
	},
	{
		title: "Blitzscaling",
		author: "Reid Hoffman & Chris Yeh",
		cover: siteMedia("/books/blitzscaling.png"),
		progress: 100,
		category: "business",
	},
	{
		title: "The Art of Doing Science and Engineering",
		author: "Richard W. Hamming",
		cover: siteMedia("/books/artofengineering.png"),
		progress: 100,
		category: "programming",
	},
	{
		title: "Street Coder",
		author: "Sedat Kapanoglu",
		cover: siteMedia("/books/streetcoder.png"),
		progress: 100,
		category: "programming",
	},
	{
		title: "Real-World Cryptography",
		author: "David Wong",
		cover: siteMedia("/books/realworldcryptography.png"),
		progress: 100,
		category: "programming",
	},
	{
		title: "Good Code, Bad Code",
		author: "Tom Long",
		cover: siteMedia("/books/goodcodebadcode.png"),
		progress: 100,
		category: "programming",
	},
	{
		title: "Think Like a CTO",
		author: "Alan Williamson",
		cover: siteMedia("/books/thinklikeacto.png"),
		progress: 100,
		category: "programming",
	},
	{
		title: "Lead Developer Career Guide",
		author: "Shelley Benhoff",
		cover: siteMedia("/books/leaddevcareerguide.png"),
		progress: 100,
		category: "programming",
	},
	{
		title: "The Mountain Is You",
		author: "Brianna Wiest",
		cover: siteMedia("/books/themountainisyou.png"),
		progress: 100,
		category: "self-help",
	},
	{
		title: "The Subtle Art of Not Giving a F*ck",
		author: "Mark Manson",
		cover: siteMedia("/books/artofnotgivingafuck.png"),
		progress: 100,
		category: "self-help",
	},
	{
		title: "Zero to One",
		author: "Peter Thiel",
		cover: siteMedia("/books/zerotoone.png"),
		progress: 100,
		category: "business",
	},
	{
		title: "Why Nations Fail",
		author: "Daron Acemoglu & James Robinson",
		cover: siteMedia("/books/whynationsfail.png"),
		progress: 100,
		category: "history",
	},
	{
		title: "Computer Science Distilled",
		author: "Wladston Ferreira Filho",
		cover: siteMedia("/books/csdistilled.png"),
		progress: 100,
		category: "programming",
	},
	{
		title: "Classic Computer Science Problems in Python",
		author: "David Kopec",
		cover: siteMedia("/books/classiccsproblemsinpython.png"),
		progress: 100,
		category: "programming",
	},
	{
		title: "Python Workout",
		author: "Reuven M. Lerner",
		cover: siteMedia("/books/pythonworkout.png"),
		progress: 100,
		category: "programming",
	},
	{
		title: "Maintenance of Everything: Part One",
		author: "Stewart Brand",
		cover: siteMedia("/books/maintenanceofeverything.png"),
		progress: 100,
		category: "science",
	},
	{
		title: "The Origins of Efficiency",
		author: "Brian Potter",
		cover: siteMedia("/books/originsofefficiency.png"),
		progress: 100,
		category: "science",
	},
	{
		title: "The Scaling Era: An Oral History of AI",
		author: "Dwarkesh Patel & Gavin Leech",
		cover: siteMedia("/books/oralhistoryofai.png"),
		progress: 100,
		category: "science",
	},
	{
		title: "Boom: Bubbles and the End of Stagnation",
		author: "Brian Potter",
		cover: siteMedia("/books/boombbubbles.png"),
		progress: 100,
		category: "business",
	},
	{
		title: "Scaling People: Tactics for Management and Company Building",
		author: "Claire Hughes Johnson",
		cover: siteMedia("/books/scalingpeople.png"),
		progress: 100,
		category: "business",
	},
	{
		title: "Pieces of the Action",
		author: "Vannevar Bush",
		cover: siteMedia("/books/piecesofaction.png"),
		progress: 100,
		category: "history",
	},
	{
		title: "Where Is My Flying Car?",
		author: "J. Storrs Hall",
		cover: siteMedia("/books/whereismyflyingcar.png"),
		progress: 100,
		category: "science",
	},
	{
		title: "The Big Score: The Billion-Dollar Story of Silicon Valley",
		author: "Michael S. Malone",
		cover: siteMedia("/books/thebigscore.png"),
		progress: 100,
		category: "business",
	},
	{
		title: "Scientific Freedom: The Elixir of Civilization",
		author: "Donald W. Braben",
		cover: siteMedia("/books/scientificfreedom.png"),
		progress: 100,
		category: "science",
	},
	{
		title:
			"Working in Public: The Making and Maintenance of Open Source Software",
		author: "Nadia Eghbal",
		cover: siteMedia("/books/workinginpublic.png"),
		progress: 100,
		category: "programming",
	},
	{
		title: "The Making of Prince of Persia",
		author: "Jordan Mechner",
		cover: siteMedia("/books/princeofpersia.png"),
		progress: 100,
		category: "programming",
	},
	{
		title: "Get Together: How to Build a Community With Your People",
		author: "Bailey Richardson & Kevin Huynh & Kai Elmer Sotto",
		cover: siteMedia("/books/gettogether.png"),
		progress: 100,
		category: "business",
	},
	{
		title: "An Elegant Puzzle: Systems of Engineering Management",
		author: "Will Larson",
		cover: siteMedia("/books/elegantpuzzle.png"),
		progress: 100,
		category: "programming",
	},
	{
		title:
			"The Revolt of The Public and the Crisis of Authority in the New Millennium",
		author: "Martin Gurri",
		cover: siteMedia("/books/revoltofthepublic.png"),
		progress: 100,
		category: "history",
	},
	{
		title:
			"Stubborn Attachments: A Vision for a Society of Free, Prosperous, and Responsible Individuals",
		author: "Tyler Cowen",
		cover: siteMedia("/books/stubbornattachments.png"),
		progress: 100,
		category: "strategy",
	},
	{
		title: "The Dream Machine",
		author: "M. Mitchell Waldrop",
		cover: siteMedia("/books/thedreammachine.png"),
		progress: 100,
		category: "science",
	},
	{
		title: "High Growth Handbook: Scaling Startups From 10 to 10,000 People",
		author: "Elad Gil",
		cover: siteMedia("/books/highgrowthhandbook.png"),
		progress: 100,
		category: "business",
	},
	{
		title: "The Law of the Sublime",
		author: "Robert Greene",
		cover: siteMedia("/books/lawofthesublime.png"),
		progress: 0,
		category: "mvp",
	},
];
