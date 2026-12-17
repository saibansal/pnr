import React from 'react';
import { Search, X, ChevronDown } from 'lucide-react';

function getFilteredOptions(options, searchValue) {
  const query = searchValue.trim().toLowerCase();
  if (!query) return options;
  return options.filter((opt) => opt.toLowerCase().includes(query));
}

function findMatchingOption(visibleOptions, searchValue) {
  const query = searchValue.trim().toLowerCase();
  const exactMatch = visibleOptions.find((opt) => opt.toLowerCase() === query);
  return exactMatch || visibleOptions[0];
}

function SearchableDropdownMenu({
  placeholder,
  searchValue,
  onSearchChange,
  onKeyDown,
  visibleOptions,
  selectedValues,
  onToggleOption
}) {
  return (
    <div className="dropdown-menu glass dropdown-menu-searchable">
      <div className="dropdown-search-box">
        <Search size={13} className="dropdown-search-icon" />
        <input
          type="text"
          className="dropdown-search-input"
          placeholder={placeholder}
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          onKeyDown={onKeyDown}
          autoFocus
        />
        {searchValue && (
          <button
            type="button"
            className="dropdown-search-clear"
            onClick={() => onSearchChange('')}
            title="Clear search"
          >
            <X size={12} />
          </button>
        )}
      </div>

      <div className="dropdown-options-scroll">
        {visibleOptions.length > 0 ? (
          visibleOptions.map((option) => (
            <label key={option} className="dropdown-item">
              <input
                type="checkbox"
                checked={selectedValues.includes(option)}
                onChange={() => onToggleOption(option)}
              />
              <span>{option}</span>
            </label>
          ))
        ) : (
          <div className="dropdown-empty-state">No matches found</div>
        )}
      </div>
    </div>
  );
}

export default function SearchableLocationDropdown({
  isOpen,
  onToggle,
  onClose,
  buttonText,
  hasSelection,
  disabled,
  options,
  selectedValues,
  onToggleOption,
  searchValue,
  onSearchChange,
  placeholder
}) {
  const visibleOptions = getFilteredOptions(options, searchValue);

  const handleSearchKeyDown = (e) => {
    if (e.key === 'Escape') {
      onClose();
    } else if (e.key === 'Enter' && visibleOptions.length > 0) {
      e.preventDefault();
      onToggleOption(findMatchingOption(visibleOptions, searchValue));
    }
  };

  return (
    <div className="custom-dropdown-container">
      <button
        type="button"
        className={`btn filter-select dropdown-trigger ${hasSelection ? 'btn-active-filter' : ''}`}
        onClick={onToggle}
        disabled={disabled}
      >
        <span>{buttonText}</span>
        <ChevronDown size={14} style={{ marginLeft: '4px' }} />
      </button>

      {isOpen && (
        <SearchableDropdownMenu
          placeholder={placeholder}
          searchValue={searchValue}
          onSearchChange={onSearchChange}
          onKeyDown={handleSearchKeyDown}
          visibleOptions={visibleOptions}
          selectedValues={selectedValues}
          onToggleOption={onToggleOption}
        />
      )}
    </div>
  );
}
