import React from 'react';
import { Download } from 'lucide-react';
import { Button } from '../ui/button';

export function LabourStatusPanel() {
  const handleDownloadCSV = () => {
    const table = document.getElementById('labour-status-table');
    if (!table) return;

    let csvContent = "data:text/csv;charset=utf-8,";
    const rows = table.querySelectorAll('tr');

    rows.forEach(function (row) {
      const cells = row.querySelectorAll('th, td');
      let rowData: string[] = [];

      cells.forEach(function (cell) {
        if (!cell.classList.contains('gap-column') && !cell.classList.contains('empty-cell')) {
          let cellText = cell.textContent?.trim() || '';
          if (cellText.includes(',') && !cellText.startsWith('"')) {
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
    link.setAttribute("download", "labour_calculation_data.csv");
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
            <div className="text-sm">ESTIMATE</div>
          </div>
          <div className="bg-gray-500 flex-[0.5]"></div>
          <div className="bg-blue-500 text-white p-3 text-center flex-[5]">
            <div className="text-sm">PAINTING & Regular Policy</div>
          </div>
          <div className="bg-gray-500 flex-[0.5]"></div>
          <div className="bg-purple-600 text-white p-3 text-center flex-[3]">
            <div className="text-sm">Labour Allowed</div>
          </div>
        </div>

        <div className="w-full overflow-x-auto">
          <table id="labour-status-table" className="w-full border-collapse min-w-[1000px] text-xs">
            <thead>
              <tr className="bg-blue-50 dark:bg-gray-700">
                <th className={`${cellClass} text-left`}>Description</th>
                <th className={`${cellClass} text-right`}>Amount (₹)</th>
                <th className={gapClass}></th>
                <th className={`${cellClass} text-left`}></th>
                <th className={`${cellClass} text-right`}>Total Paint</th>
                <th className={`${cellClass} text-right`}>75% Labour</th>
                <th className={`${cellClass} text-right`}>25% Part</th>
                <th className={`${cellClass} text-right`}>Dep @50%</th>
                <th className={gapClass}></th>
                <th className={`${cellClass} text-left`}>Type</th>
                <th className={`${cellClass} text-right`}>Allowed</th>
                <th className={`${cellClass} text-right`}>GST</th>
              </tr>
            </thead>
            <tbody>
              <tr className="dark:bg-gray-800">
                <td className={`${cellClass} text-left`}>Est. Accidental Labour</td>
                <td className={`${cellClass} text-right`}>10,000.00</td>
                <td className={gapClass}></td>
                <td className={`${cellClass} text-left bg-blue-50 dark:bg-blue-900/30`}>Allowed</td>
                <td className={`${cellClass} text-right`}>1,500.00</td>
                <td className={`${cellClass} text-right`}>1,280.00</td>
                <td className={`${cellClass} text-right`}>1,200.00</td>
                <td className={`${cellClass} text-right`}>1,200.00</td>
                <td className={gapClass}></td>
                <td className={`${cellClass} text-left`}>Repair (Lab)</td>
                <td className={`${cellClass} text-right`}>1,500.00</td>
                <td className={`${cellClass} text-right`}>150.00</td>
              </tr>

              <tr className="dark:bg-gray-800">
                <td className={`${cellClass} text-left`}>Est. Acc. Labour GST</td>
                <td className={`${cellClass} text-right`}>1,800.00</td>
                <td className={gapClass}></td>
                <td className={`${cellClass} text-left bg-blue-50 dark:bg-blue-900/30`}>GST</td>
                <td className={`${cellClass} text-right`}>150.00</td>
                <td className={`${cellClass} text-right`}>128.00</td>
                <td className={`${cellClass} text-right`}>120.00</td>
                <td className={`${cellClass} text-right`}>120.00</td>
                <td className={gapClass}></td>
                <td className={`${cellClass} text-left`}>Replace (Lab)</td>
                <td className={`${cellClass} text-right`}>1,200.00</td>
                <td className={`${cellClass} text-right`}>140.00</td>
              </tr>

              <tr className="bg-pink-50 dark:bg-pink-900/30">
                <td className={`${cellClass} text-left`}>Est. Acc. Labour Total</td>
                <td className={`${cellClass} text-right`}>11,800.00</td>
                <td className={gapClass}></td>
                <td className={`${emptyCellClass} bg-pink-50 dark:bg-pink-900/30`}></td>
                <td className={`${emptyCellClass} bg-pink-50 dark:bg-pink-900/30`}></td>
                <td className={`${emptyCellClass} bg-pink-50 dark:bg-pink-900/30`}></td>
                <td className={`${emptyCellClass} bg-pink-50 dark:bg-pink-900/30`}></td>
                <td className={`${emptyCellClass} bg-pink-50 dark:bg-pink-900/30`}></td>
                <td className={gapClass}></td>
                <td className={`${cellClass} text-left`}>Total Acc Labour</td>
                <td className={`${cellClass} text-right`}>2,700.00</td>
                <td className={`${cellClass} text-right`}>290.00</td>
              </tr>

              <tr className="dark:bg-gray-800">
                <td className={`${cellClass} text-left`}>Painting Labour (75%)</td>
                <td className={`${cellClass} text-right`}>5,000.00</td>
                <td className={gapClass}></td>
                <td className={emptyCellClass}></td>
                <td className={emptyCellClass}></td>
                <td className={emptyCellClass}></td>
                <td className={emptyCellClass}></td>
                <td className={emptyCellClass}></td>
                <td className={gapClass}></td>
                <td className={`${cellClass} text-left`}>Paint Labour (75%)</td>
                <td className={`${cellClass} text-right`}>750.00</td>
                <td className={`${cellClass} text-right`}>944.00</td>
              </tr>

              <tr className="dark:bg-gray-800">
                <td className={`${cellClass} text-left`}>Paint Labour GST (75%)</td>
                <td className={`${cellClass} text-right`}>900.00</td>
                <td className={gapClass}></td>
                <td className={emptyCellClass}></td>
                <td className={emptyCellClass}></td>
                <td className={emptyCellClass}></td>
                <td className={emptyCellClass}></td>
                <td className={emptyCellClass}></td>
                <td className={gapClass}></td>
                <td className={emptyCellClass}></td>
                <td className={emptyCellClass}></td>
                <td className={emptyCellClass}></td>
              </tr>

              <tr className="bg-pink-50 dark:bg-pink-900/30">
                <td className={`${cellClass} text-left`}>Est. Paint Labour Total</td>
                <td className={`${cellClass} text-right`}>5,900.00</td>
                <td className={gapClass}></td>
                <td className={`${emptyCellClass} bg-pink-50 dark:bg-pink-900/30`}></td>
                <td className={`${emptyCellClass} bg-pink-50 dark:bg-pink-900/30`}></td>
                <td className={`${emptyCellClass} bg-pink-50 dark:bg-pink-900/30`}></td>
                <td className={`${emptyCellClass} bg-pink-50 dark:bg-pink-900/30`}></td>
                <td className={`${emptyCellClass} bg-pink-50 dark:bg-pink-900/30`}></td>
                <td className={gapClass}></td>
                <td className={emptyCellClass}></td>
                <td className={emptyCellClass}></td>
                <td className={emptyCellClass}></td>
              </tr>

              <tr className="bg-green-50 dark:bg-green-900/30">
                <td className={`${cellClass} text-left`}>Total Estimated Labour</td>
                <td className={`${cellClass} text-right`}>17,700.00</td>
                <td className={gapClass}></td>
                <td className={`${cellClass} text-left bg-blue-50 dark:bg-blue-900/30`}>Total</td>
                <td className={`${cellClass} text-right`}>1,650.00</td>
                <td className={`${cellClass} text-right`}>1,408.00</td>
                <td className={`${cellClass} text-right`}>1,320.00</td>
                <td className={`${cellClass} text-right`}>1,320.00</td>
                <td className={gapClass}></td>
                <td className={`${cellClass} text-left`}>NET ALLOWED</td>
                <td className={`${cellClass} text-right`}>3,450.00</td>
                <td className={`${cellClass} text-right`}>1,234.00</td>
              </tr>

              <tr className="bg-yellow-50 dark:bg-yellow-900/30">
                <td className={`${cellClass} text-left`}>Painting Material (25%)</td>
                <td className={`${cellClass} text-right`}>1,966.67</td>
                <td className={gapClass}></td>
                <td className={`${emptyCellClass} bg-yellow-50 dark:bg-yellow-900/30`}></td>
                <td className={`${emptyCellClass} bg-yellow-50 dark:bg-yellow-900/30`}></td>
                <td className={`${emptyCellClass} bg-yellow-50 dark:bg-yellow-900/30`}></td>
                <td className={`${emptyCellClass} bg-yellow-50 dark:bg-yellow-900/30`}></td>
                <td className={`${emptyCellClass} bg-yellow-50 dark:bg-yellow-900/30`}></td>
                <td className={gapClass}></td>
                <td className={emptyCellClass}></td>
                <td className={emptyCellClass}></td>
                <td className={emptyCellClass}></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}