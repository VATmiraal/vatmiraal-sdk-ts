import type { SafePromise } from 'result-interface';
import type { Client } from '../client/types';
import { requestJson } from '../client/json';
import { isStringArray } from '../common/guards';
import type { ObjectRecord, PropertySpec } from './object-types';
import { isObjectRecord, isObjectRecordArray, isPropertySpecArray } from './object-guards';

/** Fetch every client object with its full vocabulary entry. */
export function fetchObjects(client: Client): SafePromise<ObjectRecord[], Error> {
	return requestJson(client, '/object', isObjectRecordArray);
}

/** Fetch a single client object by its value. */
export function fetchObject(client: Client, value: string): SafePromise<ObjectRecord, Error> {
	return requestJson(client, `/object/${encodeURIComponent(value)}`, isObjectRecord);
}

/** Fetch the category names objects are grouped under. */
export function fetchCategories(client: Client): SafePromise<string[], Error> {
	return requestJson(client, '/category', isStringArray);
}

/** Fetch every object that belongs to a category. */
export function fetchObjectsByCategory(
	client: Client,
	value: string
): SafePromise<ObjectRecord[], Error> {
	return requestJson(client, `/category/${encodeURIComponent(value)}`, isObjectRecordArray);
}

/** Fetch the specs of the properties an object can carry. */
export function fetchProperties(client: Client): SafePromise<PropertySpec[], Error> {
	return requestJson(client, '/property', isPropertySpecArray);
}

/** Fetch every object that accepts a property. */
export function fetchObjectsByProperty(
	client: Client,
	name: string
): SafePromise<ObjectRecord[], Error> {
	return requestJson(client, `/property/${encodeURIComponent(name)}`, isObjectRecordArray);
}
