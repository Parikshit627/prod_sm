/**
 * Rich Text Toolbar Component
 * 
 * Provides formatting controls for contentEditable fields
 * Features: Font selection, formatting (bold/italic/underline), alignment, lists, images, colors
 * 
 * TODO: When integrating with backend:
 * - Save toolbar preferences per user
 * - Add custom font upload capability
 * - Implement toolbar presets for different report types
 */

import React from 'react';
import { Bold, Italic, Underline, Image, Printer, List, ListOrdered } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';

interface RichTextToolbarProps {
    currentFocusedElement: HTMLElement | null;
    activeFormats: Set<string>;
    onCommand: (command: string, value?: string) => void;
    onPrint?: () => void;
    onImageUpload: () => void;
}

const RichTextToolbar: React.FC<RichTextToolbarProps> = React.memo(({
    currentFocusedElement,
    activeFormats,
    onCommand,
    onPrint,
    onImageUpload
}) => {
    return (
        <div className="w-[210mm] mx-auto mb-4 bg-gray-100 border border-gray-300 rounded p-1.5 shadow-sm print:hidden">
            <div className="flex items-center gap-1 overflow-x-auto">
                {/* Font Family Selector */}
                <div className="flex items-center pr-2 border-r border-gray-400">
                    <Select defaultValue="Roboto" onValueChange={(value) => onCommand('fontName', value)}>
                        <SelectTrigger className="w-28 h-7 text-xs">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Roboto">Roboto</SelectItem>
                            <SelectItem value="Roboto Condensed">Roboto Condensed</SelectItem>
                            <SelectItem value="Times New Roman">Times New Roman</SelectItem>
                            <SelectItem value="Arial">Arial</SelectItem>
                            <SelectItem value="Georgia">Georgia</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {/* Font Size Selector */}
                <div className="flex items-center pr-2 border-r border-gray-400">
                    <Select defaultValue="3" onValueChange={(value) => onCommand('fontSize', value)}>
                        <SelectTrigger className="w-16 h-7 text-xs">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="1">8pt</SelectItem>
                            <SelectItem value="2">10pt</SelectItem>
                            <SelectItem value="3">12pt</SelectItem>
                            <SelectItem value="4">14pt</SelectItem>
                            <SelectItem value="5">18pt</SelectItem>
                            <SelectItem value="6">24pt</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {/* Text Formatting */}
                <div className="flex items-center pr-2 border-r border-gray-400">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onCommand('bold')}
                        className={`w-7 h-7 p-0 ${activeFormats.has('bold') ? 'bg-blue-100' : ''}`}
                        title="Bold"
                    >
                        <Bold className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onCommand('italic')}
                        className={`w-7 h-7 p-0 ${activeFormats.has('italic') ? 'bg-blue-100' : ''}`}
                        title="Italic"
                    >
                        <Italic className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onCommand('underline')}
                        className={`w-7 h-7 p-0 ${activeFormats.has('underline') ? 'bg-blue-100' : ''}`}
                        title="Underline"
                    >
                        <Underline className="w-3.5 h-3.5" />
                    </Button>
                </div>

                {/* Text Alignment */}
                <div className="flex items-center pr-2 border-r border-gray-400">
                    <Select onValueChange={(value) => onCommand(value)}>
                        <SelectTrigger className="w-20 h-7 text-xs">
                            <SelectValue placeholder="Align" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="justifyLeft">Left</SelectItem>
                            <SelectItem value="justifyCenter">Center</SelectItem>
                            <SelectItem value="justifyRight">Right</SelectItem>
                            <SelectItem value="justifyFull">Justify</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {/* Lists */}
                <div className="flex items-center pr-2 border-r border-gray-400">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onCommand('insertUnorderedList')}
                        className="w-7 h-7 p-0"
                        title="Bullet List"
                    >
                        <List className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onCommand('insertOrderedList')}
                        className="w-7 h-7 p-0"
                        title="Numbered List"
                    >
                        <ListOrdered className="w-3.5 h-3.5" />
                    </Button>
                </div>

                {/* Image Upload */}
                <div className="flex items-center pr-2 border-r border-gray-400">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={onImageUpload}
                        className="w-7 h-7 p-0"
                        title="Insert Image"
                    >
                        <Image className="w-3.5 h-3.5" />
                    </Button>
                </div>

                {/* Text Color */}
                <div className="flex items-center pr-2 border-r border-gray-400">
                    <input
                        type="color"
                        className="w-7 h-7 rounded border border-gray-400 cursor-pointer"
                        onChange={(e) => onCommand('foreColor', e.target.value)}
                        title="Text Color"
                    />
                </div>

                {/* Print is intentionally hidden on section forms; report
                    generation/download belongs to the Report Generation tab. */}
                {onPrint && (
                    <div className="flex items-center">
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={onPrint}
                            className="w-7 h-7 p-0"
                            title="Print Document"
                        >
                            <Printer className="w-3.5 h-3.5" />
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
});

RichTextToolbar.displayName = 'RichTextToolbar';

export default RichTextToolbar;
