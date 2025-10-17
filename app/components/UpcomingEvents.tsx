"use client";

// An inline SVG component for the calendar icon. No need to install libraries.
const CalendarIcon = () => (
	<svg
		xmlns="http://www.w3.org/2000/svg"
		className="h-5 w-5"
		fill="none"
		viewBox="0 0 24 24"
		stroke="currentColor"
		strokeWidth={2}
	>
		<path
			strokeLinecap="round"
			strokeLinejoin="round"
			d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
		/>
	</svg>
);

// Dummy data for the event list
const events = [
	{
		id: 1,
		time: "10:00 AM - 10:30 AM",
		title: "Daily Standup",
		location: "Google Meet",
		isVirtual: true,
	},
	{
		id: 2,
		time: "1:00 PM - 2:00 PM",
		title: "Design Review",
		location: "Figma",
		isVirtual: false,
	},
	{
		id: 3,
		time: "3:30 PM - 4:00 PM",
		title: "1-on-1 with Manager",
		location: "Zoom",
		isVirtual: true,
	},
	{
		id: 4,
		time: "5:00 PM - 6:00 PM",
		title: "Design Review Meeting with Team",
		location: "Figma",
		isVirtual: false,
	},
	{
		id: 5,
		time: "7:30 PM - 9:00 PM",
		title: "1-on-1 with Section Lead",
		location: "Zoom",
		isVirtual: true,
	},
	// {
	// 	id: 6,
	// 	time: "9:30 PM - 10:00 PM",
	// 	title: "1-on-1 with Section Manager",
	// 	location: "Zoom",
	// 	isVirtual: true,
	// },
];

export default function UpcomingEvents() {
	return (
		<div className="bg-gray-800 p-4 h-full overflow-y-auto">
			<h2 className="text-lg font-semibold text-white mb-4 text-center">
				Upcoming Events
			</h2>
			<div className="space-y-4 overflow-y-auto max-h-[90%] pr-2">
				{events.map((event) => (
					<div
						key={event.id}
						className="bg-gray-700 p-3 rounded-lg flex items-center space-x-3 transition-all hover:bg-gray-600"
					>
						<div className="flex-shrink-0 text-gray-400">
							<CalendarIcon />
						</div>
						<div className="flex-1 min-w-0">
							<p className="text-sm font-semibold text-white truncate">
								{event.title}
							</p>
							<p className="text-xs text-gray-300">
								{event.time}
							</p>
							<p className="text-xs text-gray-400 mt-1 truncate">
								{event.location}
							</p>
						</div>
						{event.isVirtual && (
							<button className="self-start sm:self-center text-xs bg-blue-600 text-white px-3 py-1 rounded-full hover:bg-blue-700 transition-colors flex-shrink-0">
								Join
							</button>
						)}
					</div>
				))}
				{events.length === 0 && (
					<p className="text-sm text-gray-400">No upcoming events.</p>
				)}
			</div>
		</div>
	);
}
