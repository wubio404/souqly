import { useEffect, useId, useMemo, useState } from 'react';

/**
 * Two-step cascading selector: Operation -> Material -> capability_id.
 * Supports required form selection and optional filter-bar usage.
 */
export default function CapabilitySelector({
  capabilities,
  capabilityId,
  operation,
  onChange,
  onOperationChange,
  name = 'capability_id',
  required = false,
  allowEmpty = false,
  emptyOperationLabel = 'Choose operation',
  emptyMaterialLabel = 'Choose material',
  stacked = false,
  fallbackLabel,
}) {
  const opId = useId();
  const matId = useId();

  const list = Array.isArray(capabilities) ? capabilities : [];
  const loaded = Array.isArray(capabilities);

  const operations = useMemo(() => {
    return [...new Set(list.map((c) => c.operation).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  }, [list]);

  const matchedCap = useMemo(() => {
    if (!capabilityId) return null;
    return list.find((c) => String(c.capability_id) === String(capabilityId)) || null;
  }, [list, capabilityId]);

  const fallbackParts = useMemo(() => {
    if (!fallbackLabel || !String(fallbackLabel).includes('·')) return null;
    const [op, mat] = String(fallbackLabel).split('·').map((s) => s.trim());
    return op && mat ? { operation: op, material: mat } : null;
  }, [fallbackLabel]);

  const [selectedOp, setSelectedOp] = useState(() => operation ?? matchedCap?.operation ?? fallbackParts?.operation ?? '');
  const [selectedMat, setSelectedMat] = useState(() => matchedCap?.material || fallbackParts?.material || '');

  useEffect(() => {
    if (operation !== undefined) {
      setSelectedOp((prev) => (prev === operation ? prev : operation));
      if (!operation) setSelectedMat((prev) => (prev ? '' : prev));
    }
  }, [operation]);

  useEffect(() => {
    if (!capabilityId) {
      setSelectedMat((prev) => (prev ? '' : prev));
      return;
    }
    if (matchedCap) {
      setSelectedOp((prev) => (prev === matchedCap.operation ? prev : matchedCap.operation));
      setSelectedMat((prev) => (prev === matchedCap.material ? prev : matchedCap.material));
    } else if (fallbackParts) {
      setSelectedOp((prev) => (prev === fallbackParts.operation ? prev : fallbackParts.operation));
      setSelectedMat((prev) => (prev === fallbackParts.material ? prev : fallbackParts.material));
    }
  }, [capabilityId, matchedCap, fallbackParts]);

  const materials = useMemo(() => {
    if (!selectedOp) return [];
    const mats = list
      .filter((c) => c.operation === selectedOp)
      .map((c) => c.material)
      .filter(Boolean);
    return [...new Set(mats)].sort((a, b) => a.localeCompare(b));
  }, [list, selectedOp]);

  const handleOpChange = (e) => {
    const nextOp = e.target.value;
    setSelectedOp(nextOp);
    setSelectedMat('');
    onOperationChange?.(nextOp);
    onChange?.('');
  };

  const handleMatChange = (e) => {
    const nextMat = e.target.value;
    setSelectedMat(nextMat);
    if (!nextMat || !selectedOp) {
      onChange?.('');
      return;
    }
    const found = list.find((c) => c.operation === selectedOp && c.material === nextMat);
    onChange?.(found ? String(found.capability_id) : '');
  };

  const opOptions = operations.length
    ? operations
    : selectedOp
      ? [selectedOp]
      : [];

  const matOptions = materials.length
    ? materials
    : selectedMat
      ? [selectedMat]
      : [];

  const opDisabled = !loaded && !opOptions.length;
  const matDisabled = !selectedOp || (!loaded && !matOptions.length);

  return (
    <div className={stacked ? 'cap-selector stacked' : 'cap-selector row'}>
      {name && <input type="hidden" name={name} value={capabilityId ? String(capabilityId) : ''} />}

      <div className="field">
        <label className="field-label" htmlFor={opId}>Operation</label>
        <select
          id={opId}
          value={selectedOp}
          onChange={handleOpChange}
          required={required && !allowEmpty}
          disabled={opDisabled}
        >
          <option value="">
            {!loaded && !opOptions.length
              ? 'Loading operations…'
              : loaded && !operations.length
                ? 'No operations available'
                : emptyOperationLabel}
          </option>
          {opOptions.map((op) => (
            <option key={op} value={op}>{op}</option>
          ))}
        </select>
      </div>

      <div className="field">
        <label className="field-label" htmlFor={matId}>Material</label>
        <select
          id={matId}
          value={selectedMat}
          onChange={handleMatChange}
          required={required && !allowEmpty}
          disabled={matDisabled}
        >
          <option value="">
            {!selectedOp ? 'Select an operation first' : emptyMaterialLabel}
          </option>
          {matOptions.map((mat) => (
            <option key={mat} value={mat}>{mat}</option>
          ))}
        </select>
      </div>
    </div>
  );
}
