import { useState, useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form@7.55.0';
import { Label } from '../ui/label';
import { Button } from '../ui/button';

// Damage Row Interface
interface DamageRow {
  partsName: string;
  description: string;
}

// Damage Details Form Data Interface
interface DamageDetailsFormData {
  damagedesc: DamageRow[];
}

interface DamageDetailsTabProps {
  showToast: (message: string) => void;
  onNext: () => void;
  onPrev: () => void;
  damageDetails?: {
    damagedesc?: DamageRow[];
  };
  companyGenId?: string;
  insurenceGenId?: string;
  referenceNo?: string | null;
  userName?: string | null;
  workedByUserId?: string;
  fullName?: string | null;
  surveyType?: string | null;
  asset?: string | null;
  regAbbreviation?: string | null;
  selectedTabIndex?: number;
}

// Default damage rows (from Angular component)
const defaultDamageRows: DamageRow[] = [
  {
    partsName: 'CIRCUMSTANCES & BEHAVIOUR OF LOSS',
    description: 'As the vehicle sustained COLLISION/HIT etc. which resulted in MODERATE/MINORloss to the insured vehicle. The cause and nature of loss narrated as well thestatement explains the characteristics of the loss which is noted by us carefully. Allthe affected area as well as specific main parts loss due to the said incident areelaborated step by step under the various section titled under the heading of "Major Assemblies."'
  },
  {
    partsName: 'CABIN ASSEMBLY/BODY SHELL ',
    description: 'Front Wind Screen was found BROKEN; + Front Bumper found BENT with itsassociated metal bars and support members bent; + Both Headlight/Indicator tocheck and housing effected; + Front Panel --- effected due to incident with plasticgrills and monograms uprooted; Claddings found effected; Roof/Mattha of thvehicle escaped ; Dashboard and instrument panel/cluster fittingdisplaced/uprooted. Cabin pushed/misaligned on its foundation; Foundation to bechecked; These are the main damages sustained by the cabin and its associated assemblies. [In minimum words cabin is in the condition of less than moderate lossand is repairable.]'
  },
  {
    partsName: 'CHASSIS FRAME :',
    description: 'May be MISALIGNED due to direct impact or travel of impact-EXTENT NEED TO BE CHECK'
  },
  {
    partsName: 'AXLE (Front & Rear) :',
    description: 'Front Axle seems Safe, Rear Axle axle intact. Any minor misalignment will be revealed at the time of the opening'
  },
  {
    partsName: 'COOLING SYSTEM :',
    description: 'Front impact found. Intercooler & Radiator system (Cores) with fan assy in its fames to be checked. Actual extent will be revealed at the time of opening the assemblies.'
  },
  {
    partsName: 'TRANSMISSION SYSTEM :',
    description: 'Gear BOX & the PROPELLER SHAFT till DIFFERENTIAL no visible externally, but are safe'
  },
  {
    partsName: 'ENGINE & SURROUNDING :',
    description: 'Engine mechinical parts safe, Child part might be checked.'
  },
  {
    partsName: 'ELECTRICALS & WIRING :',
    description: 'Associated with the accidental portion wiring is damaged.'
  },
  {
    partsName: 'BATTERY :',
    description: 'Battery found INTACT in its casing.'
  },
  {
    partsName: 'FUEL SYSTEM :',
    description: 'Fuel Tank found escaped from external damages.'
  },
  {
    partsName: 'EXHAUST SYSTEM : ',
    description: 'Silencer with the associated pollution control parts found intact.'
  },
  {
    partsName: 'BRAKING SYSTEM : ',
    description: 'Braking system till the wheels found intact except the accidental area'
  },
  {
    partsName: ' STEERING SYSTEM : ',
    description: 'STEERING GEARBOX Intact Linkage system till wheels to be checked.'
  },
  {
    partsName: 'SUSPENSION SYSTEM :',
    description: 'Front suspension system found effected, rest is Ok.'
  },
  {
    partsName: 'WHEEL, DISC & TYRE :',
    description: 'Wheel & Tyre found safe.'
  },
  {
    partsName: 'LOAD BODY :',
    description: 'As the vehicle sustained the loss in front portion, backside load body portion found escaped. Actual extent or severity regarding loss will reveal itself at the time of final survey. Misalignment due to impact movement should be considered.'
  },
  {
    partsName: 'MISC DAMAGES :',
    description: 'All visible damages to the misc items like claddings, plastic attachments etc. to be considered associated with the accidental portion.'
  },
  {
    partsName: '',
    description: ''
  }
];

export function DamageDetailsTab({ 
  showToast, 
  onNext, 
  onPrev,
  damageDetails,
  companyGenId,
  insurenceGenId,
  referenceNo,
  userName,
  workedByUserId,
  fullName,
  surveyType,
  asset,
  regAbbreviation,
  selectedTabIndex
}: DamageDetailsTabProps) {
  console.log('[DamageDetailsTab] Component rendered');
  console.log('[DamageDetailsTab] damageDetails data:', damageDetails);
  console.log('[DamageDetailsTab] companyGenId:', companyGenId);
  console.log('[DamageDetailsTab] insurenceGenId:', insurenceGenId);
  
  // State management
  const [isSaved, setIsSaved] = useState(false);
  
  // Initialize react-hook-form with useFieldArray for dynamic rows
  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors }
  } = useForm<DamageDetailsFormData>({
    defaultValues: {
      damagedesc: defaultDamageRows,
    },
  });

  // useFieldArray for managing dynamic damage rows
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'damagedesc',
  });

  // Populate form with fetched data from damageDetails prop
  const populateFormData = (data: { damagedesc?: DamageRow[] }) => {
    console.log('[DamageDetailsTab] Populating form data:', data);
    
    if (data.damagedesc && Array.isArray(data.damagedesc)) {
      // Replace default rows with fetched data
      setValue('damagedesc', data.damagedesc);
      setIsSaved(true);
    }
    
    console.log('[DamageDetailsTab] Form populated successfully');
  };

  // Populate form when damageDetails prop changes
  useEffect(() => {
    if (damageDetails) {
      console.log('[DamageDetailsTab] damageDetails prop received, populating form');
      populateFormData(damageDetails);
    }
  }, [damageDetails]);

  /**
   * Add a new damage row
   */
  const addDamageRow = () => {
    console.log('[DamageDetailsTab] Adding new damage row');
    append({ partsName: '', description: '' });
  };

  /**
   * Remove a damage row
   */
  const removeDamageRow = (index: number) => {
    console.log('[DamageDetailsTab] Removing damage row at index:', index);
    if (fields.length > 1) {
      remove(index);
    }
  };

  const onSubmit = (data: DamageDetailsFormData) => {
    console.log('[DamageDetailsTab] Form submitted');
    console.log('[DamageDetailsTab] Form data:', data);
    showToast('Damage details saved successfully!');
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="w-full bg-white rounded-lg shadow-lg border border-gray-200 p-3 sm:p-4 lg:p-6 space-y-5 lg:space-y-6">
      {/* DAMAGE DETAILS TABLE */}
      <div className="space-y-4">
        <h2 className="text-foreground pb-2">Damage Details</h2>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse border-2 border-gray-400">
            <thead className="bg-gray-200">
              <tr>
                <th className="border-2 border-gray-400 px-2 py-2 w-12">S. No</th>
                <th className="border-2 border-gray-400 px-2 py-2">Parts Name</th>
                <th className="border-2 border-gray-400 px-2 py-2">Description</th>
                <th className="border-2 border-gray-400 px-2 py-2 w-16 text-center">
                  <Button
                    type="button"
                    onClick={addDamageRow}
                    className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white"
                    title="Add Row"
                  >
                    +
                  </Button>
                </th>
              </tr>
            </thead>
            <tbody>
              {fields.map((field, index) => (
                <tr key={field.id}>
                  <td className="border-2 border-gray-400 px-2 py-2 text-center">
                    {index + 1}
                  </td>

                  {/* Parts Name */}
                  <td className="border-2 border-gray-400 px-2 py-2" style={{ width: '250px' }}>
                    <input
                      type="text"
                      {...register(`damagedesc.${index}.partsName`)}
                      className="w-full px-2 py-1 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
                      placeholder="Parts Name"
                    />
                  </td>

                  {/* Description */}
                  <td className="border-2 border-gray-400 px-2 py-2">
                    <textarea
                      {...register(`damagedesc.${index}.description`)}
                      rows={3}
                      className="w-full px-2 py-1 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md resize-vertical"
                      placeholder="Description"
                    />
                  </td>

                  {/* Action */}
                  <td className="border-2 border-gray-400 px-2 py-2 text-center">
                    {fields.length > 1 && (
                      <Button
                        type="button"
                        onClick={() => removeDamageRow(index)}
                        className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white"
                        title="Remove Row"
                      >
                        ×
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row justify-between gap-3 lg:gap-4 pt-6 border-t-2 border-gray-200">
        <Button
          type="button"
          onClick={onPrev}
          variant="outline"
          className="px-6 sm:px-8 hover:bg-gray-100 transition-colors"
        >
          Back
        </Button>
        <div className="flex flex-col sm:flex-row gap-2 lg:gap-3">
          <Button
            type="submit"
            className="bg-cyan-500 hover:bg-cyan-600 text-black px-6 sm:px-8 transition-all shadow-md hover:shadow-lg"
          >
            SAVE / EDIT
          </Button>
          <Button
            type="button"
            onClick={onNext}
            className="bg-gray-600 hover:bg-gray-700 text-white px-6 sm:px-8 transition-all shadow-md hover:shadow-lg"
          >
            Next
          </Button>
        </div>
      </div>

      {/* Save Status Indicator */}
      {isSaved && (
        <div className="mt-4 text-green-600">
          ✓ Damage Details Saved
        </div>
      )}
    </form>
  );
}
