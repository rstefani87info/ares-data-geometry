import { isIterable } from "@ares/data-arrays";

export function isWithinDistance(value, expected) {
	return isDistanceComparison(value, expected, (distance, radius) => distance < radius);
}

export function isWithinEqualDistance(value, expected) {
	return isDistanceComparison(value, expected, (distance, radius) => distance <= radius);
}

export function isOverEqualDistance(value, expected) {
	return isDistanceComparison(value, expected, (distance, radius) => distance >= radius);
}

export function isOverDistance(value, expected) {
	return isDistanceComparison(value, expected, (distance, radius) => distance > radius);
}

export function isSameDistance(value, expected) {
	return isDistanceComparison(value, expected, (distance, radius) => distance === radius);
}

export function isWithinGeoDistance(value, expected) {
	return isGeoDistanceComparison(value, expected, (distance, radius) => distance < radius);
}

export function isWithinEqualGeoDistance(value, expected) {
	return isGeoDistanceComparison(value, expected, (distance, radius) => distance <= radius);
}

export function isOverEqualGeoDistance(value, expected) {
	return isGeoDistanceComparison(value, expected, (distance, radius) => distance >= radius);
}



function isDistanceComparison(value, expected, comparison) {
	const target = toNumericVector(value);
	const parameters = isIterable(expected) && typeof expected !== "string"
		? [...expected]
		: [];
	const numbers = parameters.map(Number);
	const dimensions = numbers.length === 3 || numbers.length === 4
		? numbers.length - 1
		: 0;

	if (
		!dimensions ||
		numbers.some((number) => Number.isNaN(number)) ||
		numbers.at(-1) < 0 ||
		!target ||
		target.length !== dimensions
	) {
		return false;
	}

	const distanceSquared = target.reduce(
		(total, coordinate, index) => total + (coordinate - numbers[index]) ** 2,
		0,
	);
	return comparison(distanceSquared, numbers.at(-1) ** 2);
}


export function isOverGeoDistance(value, expected) {
	return isGeoDistanceComparison(value, expected, (distance, radius) => distance > radius);
}

export function isSameGeoDistance(value, expected) {
	return isGeoDistanceComparison(value, expected, (distance, radius) => distance === radius);
}
function isValidLatitude(lat) {
	return lat >= -90 && lat <= 90;
}

function isValidLongitude(lng) {
	return lng >= -180 && lng <= 180;
}

function isValidGeoDistanceInput(target, numbers, dimensions) {
	if (!dimensions || !target || target.length !== dimensions) {return false;}
	if (numbers.some((number) => Number.isNaN(number)) || numbers.at(-1) < 0) {return false;}
	if (!isValidLatitude(target[0]) || !isValidLatitude(numbers[0])) {return false;}
	if (!isValidLongitude(target[1]) || !isValidLongitude(numbers[1])) {return false;}
	return true;
}

function isGeoDistanceComparison(value, expected, comparison) {
	const target = toNumericVector(value);
	const parameters = isIterable(expected) && typeof expected !== "string"
		? [...expected]
		: [];
	const numbers = parameters.map(Number);
	const dimensions = numbers.length === 3 || numbers.length === 4
		? numbers.length - 1
		: 0;

	if (!isValidGeoDistanceInput(target, numbers, dimensions)) {
		return false;
	}

	const earthRadius = 6371008.8;
	const latitudeDelta = toRadians(numbers[0] - target[0]);
	const longitudeDelta = toRadians(numbers[1] - target[1]);
	const targetLatitude = toRadians(target[0]);
	const referenceLatitude = toRadians(numbers[0]);
	const haversine = Math.sin(latitudeDelta / 2) ** 2
		+ Math.cos(targetLatitude) * Math.cos(referenceLatitude)
		* Math.sin(longitudeDelta / 2) ** 2;
	const surfaceDistance = 2 * earthRadius * Math.atan2(
		Math.sqrt(haversine),
		Math.sqrt(1 - haversine),
	);
	const altitudeDistance = dimensions === 3 ? target[2] - numbers[2] : 0;
	const distance = Math.sqrt(surfaceDistance ** 2 + altitudeDistance ** 2);

	return comparison(distance, numbers.at(-1));
}

function toRadians(value) {
	return value * Math.PI / 180;
}

function toNumericVector(value) {
	const values = isIterable(value) && typeof value !== "string"
		? [...value]
		: value && typeof value === "object"
			? Object.values(value)
			: [];
	const coordinates = values
		.filter((coordinate) => coordinate !== "" && coordinate !== null && !Number.isNaN(Number(coordinate)))
		.slice(0, 3)
		.map(Number);
	return coordinates.length === 2 || coordinates.length === 3
		? coordinates
		: null;
}
