import { CollectorRecord } from '../../types';
import { fetchWebPage } from '../../helpers/http';
import { SPANISH_MONTHS_FULL } from '../../helpers/date';
import { extractTableData } from '../../helpers/html';
import {
	parseValidYearRows,
	expandMonthlyColumns,
	toTimeSeriesRecords
} from '../../helpers/table';

const IPC_URL = 'https://si3.bcentral.cl/indicadoressiete/secure/Serie.aspx?gcode=IPC&param=UQBSAEYAYwAxAFIARABYADAALQBqAHAAWABKAHEAcQBzAHAAQgB4ADcATwBHAGIAMgBfAEwATgBOAHIAWQA1ACMAZwBsAC4AeABtAEwATQBsAHcAdQBvAGQARwBQAGUARQBvAG0ASwB4AEQAbABTAGgARgAxAGUAQgBxAHkAcwA5AG8ARQAzAGgAMQBPAFQARgBSAEwASABZAE0ARgBKAFoAMwBmAHYATgBoAGMANQBpAE8ANwBFAGMAJAA=';

export async function* collect(): AsyncGenerator<CollectorRecord> {
	const html = await fetchWebPage(IPC_URL);
	const { headers, rows } = extractTableData(html, '#gr', {
		headerCellSelector: 'th'
	});

	const validYearRows = parseValidYearRows(rows, 1900, 2100);
	const monthlyDataPoints = expandMonthlyColumns(validYearRows, headers, SPANISH_MONTHS_FULL);
	const records = toTimeSeriesRecords(monthlyDataPoints, 'banco-central-ipc', {
		tipo: 'variacion_mensual',
		fuente: 'indicadores_diarios_bcentral'
	});

	yield* records;
}
