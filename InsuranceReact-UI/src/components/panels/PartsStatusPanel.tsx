import React from 'react';
import { Download } from 'lucide-react';
import { Button } from '../ui/button';

export function PartsStatusPanel() {
  const handleDownloadCSV = () => {
    const table = document.getElementById('parts-status-table');
    if (!table) return;

    let csvContent = "data:text/csv;charset=utf-8,";
    const rows = table.querySelectorAll('tr');

    rows.forEach(function (row) {
      const cells = row.querySelectorAll('th, td');
      let rowData: string[] = [];

      cells.forEach(function (cell) {
        if (!cell.classList.contains('gap-column') && !cell.classList.contains('empty-cell')) {
          let cellText = cell.textContent?.trim() || '';
          if (cell.classList.contains('gross-allowed') ||
            cell.classList.contains('actual-allowed') ||
            cell.classList.contains('allowed')) {
            cellText = cellText.replace(/[^\d.-]/g, '');
          }
          if (cellText.includes(',')) {
            cellText = '"' + cellText + '"';
          }
          rowData.push(cellText);
        }
      });

      csvContent += rowData.join(',') + '\r\n';
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "part_status_data.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const cellClass = "border border-gray-300 dark:border-gray-600 p-2 dark:text-gray-200";
  const gapClass = "gap-column w-5 bg-gray-50 dark:bg-gray-900 border-0";
  const emptyCellClass = "border border-gray-300 dark:border-gray-600 p-2 empty-cell bg-gray-50 dark:bg-gray-700";

  return (
    <div>
      <Button
        onClick={handleDownloadCSV}
        className="mb-2 bg-gray-800 hover:bg-gray-700 text-white"
        size="sm"
      >
        <Download className="w-4 h-4 mr-2" />
        Download CSV/Excel
      </Button>

      <div className="w-full bg-white dark:bg-gray-800 rounded-md shadow-md overflow-hidden">
        <div className="flex">
          <div className="bg-gray-800 text-white p-3 text-center flex-[2]">
            <div className="text-sm">Estimate Segment</div>
          </div>
          <div className="bg-gray-500 flex-[0.5]"></div>
          <div className="bg-blue-500 text-white p-3 text-center flex-[5]">
            <div className="text-sm">Type Base Allowed</div>
          </div>
          <div className="bg-gray-500 flex-[0.5]"></div>
          <div className="bg-purple-600 text-white p-3 text-center flex-[4]">
            <div className="text-sm">GST Based Allowed</div>
          </div>
        </div>

        <div className="w-full overflow-x-auto">
          <table id="parts-status-table" className="w-full border-collapse min-w-[1000px] text-xs">
            <thead>
              <tr className="bg-blue-50 dark:bg-gray-700">
                <th className={`${cellClass} text-left`}>ESTIMATED PARTS</th>
                <th className={`${cellClass} text-right`}>Amount (₹)</th>
                <th className={gapClass}></th>
                <th className={`${cellClass} text-left`}>Type</th>
                <th className={`${cellClass} text-right text-blue-600 dark:text-blue-400`}>Gross Allowed</th>
                <th className={`${cellClass} text-right`}>Applied Dep</th>
                <th className={`${cellClass} text-right text-pink-600 dark:text-pink-400`}>Actual Allowed</th>
                <th className={`${cellClass} text-right`}>Applied GST (₹)</th>
                <th className={gapClass}></th>
                <th className={`${cellClass} text-left`}>Type</th>
                <th className={`${cellClass} text-right text-green-700 dark:text-green-400`}>Allowed</th>
                <th className={`${cellClass} text-right`}>GST</th>
                <th className={`${cellClass} text-right`}>DEP</th>
              </tr>
            </thead>
            <tbody>
              <tr className="dark:bg-gray-800">
                <td className={`${cellClass} text-left`}>Parts Sub Total</td>
                <td className={`${cellClass} text-right`}>15625.00</td>
                <td className={gapClass}></td>
                <td className={`${cellClass} text-left`}>Metal</td>
                <td className={`${cellClass} text-right text-blue-600 dark:text-blue-400 gross-allowed`}>1500.00</td>
                <td className={`${cellClass} text-right`}>1280.00</td>
                <td className={`${cellClass} text-right text-pink-600 dark:text-pink-400 actual-allowed`}>1200.00</td>
                <td className={`${cellClass} text-right`}>1200.00</td>
                <td className={gapClass}></td>
                <td className={`${cellClass} text-left`}>Parts (28%)</td>
                <td className={`${cellClass} text-right text-green-700 dark:text-green-400 allowed`}>1500.00</td>
                <td className={`${cellClass} text-right`}>1280.00</td>
                <td className={`${cellClass} text-right`}>1200.00</td>
              </tr>

              <tr className="dark:bg-gray-800">
                <td className={`${cellClass} text-left`}>GST Portion</td>
                <td className={`${cellClass} text-right`}>2360.00</td>
                <td className={gapClass}></td>
                <td className={`${cellClass} text-left`}>Plastic</td>
                <td className={`${cellClass} text-right text-blue-600 dark:text-blue-400 gross-allowed`}>750.00</td>
                <td className={`${cellClass} text-right`}>944.00</td>
                <td className={`${cellClass} text-right text-pink-600 dark:text-pink-400 actual-allowed`}>944.00</td>
                <td className={`${cellClass} text-right`}>944.00</td>
                <td className={gapClass}></td>
                <td className={`${cellClass} text-left`}>Parts (18%)</td>
                <td className={`${cellClass} text-right text-green-700 dark:text-green-400 allowed`}>750.00</td>
                <td className={`${cellClass} text-right`}>944.00</td>
                <td className={`${cellClass} text-right`}>944.00</td>
              </tr>

              <tr className="dark:bg-gray-800">
                <td className={`${cellClass} text-left`}>Paint (25%) as parts</td>
                <td className={`${cellClass} text-right`}>800.00</td>
                <td className={gapClass}></td>
                <td className={`${cellClass} text-left`}>Glass</td>
                <td className={`${cellClass} text-right text-blue-600 dark:text-blue-400 gross-allowed`}>250.00</td>
                <td className={`${cellClass} text-right`}>944.00</td>
                <td className={`${cellClass} text-right text-pink-600 dark:text-pink-400 actual-allowed`}>944.00</td>
                <td className={`${cellClass} text-right`}>944.00</td>
                <td className={gapClass}></td>
                <td className={`${cellClass} text-left`}>Parts (00%)</td>
                <td className={`${cellClass} text-right text-green-700 dark:text-green-400 allowed`}>250.00</td>
                <td className={`${cellClass} text-right`}>944.00</td>
                <td className={`${cellClass} text-right`}>944.00</td>
              </tr>

              <tr className="dark:bg-gray-800">
                <td className={emptyCellClass}></td>
                <td className={emptyCellClass}></td>
                <td className={gapClass}></td>
                <td className={`${cellClass} text-left`}>II Hand</td>
                <td className={`${cellClass} text-right text-blue-600 dark:text-blue-400 gross-allowed`}>0.00</td>
                <td className={`${cellClass} text-right`}>0.00</td>
                <td className={`${cellClass} text-right text-pink-600 dark:text-pink-400 actual-allowed`}>0.00</td>
                <td className={`${cellClass} text-right`}>0.00</td>
                <td className={gapClass}></td>
                <td className={`${cellClass} text-left`}>Parts (05%)</td>
                <td className={`${cellClass} text-right text-green-700 dark:text-green-400 allowed`}>0.00</td>
                <td className={`${cellClass} text-right`}>0.00</td>
                <td className={`${cellClass} text-right`}>0.00</td>
              </tr>

              <tr className="dark:bg-gray-800">
                <td className={emptyCellClass}></td>
                <td className={emptyCellClass}></td>
                <td className={gapClass}></td>
                <td className={`${cellClass} text-left`}>Other</td>
                <td className={`${cellClass} text-right text-blue-600 dark:text-blue-400 gross-allowed`}>0.00</td>
                <td className={`${cellClass} text-right`}>0.00</td>
                <td className={`${cellClass} text-right text-pink-600 dark:text-pink-400 actual-allowed`}>0.00</td>
                <td className={`${cellClass} text-right`}>0.00</td>
                <td className={gapClass}></td>
                <td className={`${cellClass} text-left`}>Parts (12%)</td>
                <td className={`${cellClass} text-right text-green-700 dark:text-green-400 allowed`}>0.00</td>
                <td className={`${cellClass} text-right`}>0.00</td>
                <td className={`${cellClass} text-right`}>0.00</td>
              </tr>

              <tr className="bg-green-50 dark:bg-green-900/30">
                <td className={`${cellClass} text-left`}>PART ESTIMATE (T)</td>
                <td className={`${cellClass} text-right`}>18,785.00</td>
                <td className={gapClass}></td>
                <td className={`${emptyCellClass} bg-green-50 dark:bg-green-900/30`}></td>
                <td className={`${cellClass} text-right text-blue-600 dark:text-blue-400 gross-allowed`}>2,500.00</td>
                <td className={`${cellClass} text-right`}>3,168.00</td>
                <td className={`${cellClass} text-right text-pink-600 dark:text-pink-400 actual-allowed`}>3,088.00</td>
                <td className={`${cellClass} text-right`}>3,088.00</td>
                <td className={gapClass}></td>
                <td className={`${emptyCellClass} bg-green-50 dark:bg-green-900/30`}></td>
                <td className={`${cellClass} text-right text-green-700 dark:text-green-400 allowed`}>2,500.00</td>
                <td className={`${cellClass} text-right`}>3,168.00</td>
                <td className={`${cellClass} text-right`}>3,088.00</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}