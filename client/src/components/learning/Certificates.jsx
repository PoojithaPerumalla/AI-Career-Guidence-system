import React, { useState, useEffect } from 'react';
import { Award, CheckCircle, Printer, Download, Share2, ShieldCheck, Sparkles } from 'lucide-react';
import { api } from '../../services/api';

export default function Certificates({ onExploreCourses }) {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCert, setSelectedCert] = useState(null);

  useEffect(() => {
    const fetchCerts = async () => {
      try {
        setLoading(true);
        const data = await api.getCertificates();
        setCertificates(data);
        if (data.length > 0) setSelectedCert(data[0]);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCerts();
  }, []);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Verified Course Certificates</h2>
          <p className="text-xs text-slate-500 mt-1">
            Official verifiable proof of course completion and engineering competency.
          </p>
        </div>
        <span className="px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-xs font-bold flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          {certificates.length} Verified Credentials
        </span>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="w-8 h-8 border-4 border-brand-600 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
          <p className="text-xs text-slate-500">Loading credentials...</p>
        </div>
      ) : certificates.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-slate-200 p-8 shadow-sm">
          <Award className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">No Certificates Earned Yet</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto mt-1 mb-4">
            Complete 100% of all lessons in any course from "My Learning" to automatically earn your verified credential.
          </p>
          <button
            onClick={onExploreCourses}
            className="px-4 py-2 text-xs font-bold bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition"
          >
            Explore Courses
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Certificate Selection List */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-slate-600 uppercase tracking-wider">Earned Credentials</h3>
            {certificates.map(cert => (
              <button
                key={cert.certificateId}
                onClick={() => setSelectedCert(cert)}
                className={`w-full text-left p-4 rounded-xl border transition ${
                  selectedCert?.certificateId === cert.certificateId
                    ? 'bg-brand-50 border-brand-300 shadow-sm'
                    : 'bg-white border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <Award className="w-4 h-4 text-amber-500" />
                  <span className="text-xs font-bold text-slate-900 line-clamp-1">{cert.courseTitle}</span>
                </div>
                <p className="text-[11px] text-slate-500">ID: {cert.certificateId}</p>
                <p className="text-[11px] text-emerald-600 font-semibold mt-1">Verified: {new Date(cert.issueDate).toLocaleDateString()}</p>
              </button>
            ))}
          </div>

          {/* Certificate Preview Card */}
          {selectedCert && (
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-gradient-to-br from-amber-50/50 via-white to-amber-50/30 rounded-2xl border-4 border-double border-amber-200 p-8 sm:p-12 text-center shadow-lg relative print:m-0 print:border-2">
                {/* Seal Icon */}
                <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-amber-500 to-amber-300 text-white flex items-center justify-center mx-auto mb-4 shadow-md">
                  <Award className="w-9 h-9" />
                </div>

                <p className="text-xs font-extrabold uppercase tracking-widest text-amber-700 mb-1">
                  CAMPUS2CAREER ACADEMY
                </p>
                <h1 className="text-2xl sm:text-3xl font-serif font-black text-slate-900 mb-2">
                  Certificate of Competency
                </h1>
                <p className="text-xs text-slate-500 mb-6 italic">This is to officially certify that</p>

                <h2 className="text-2xl font-black text-brand-700 tracking-wide mb-1 border-b-2 border-brand-200 pb-2 max-w-sm mx-auto">
                  {selectedCert.studentName}
                </h2>
                <p className="text-xs text-slate-600 font-medium mt-1">
                  Student ID: <span className="font-bold text-slate-800">{selectedCert.studentIdNumber}</span> • {selectedCert.department}
                </p>

                <p className="text-xs text-slate-600 max-w-lg mx-auto mt-4 leading-relaxed">
                  Has successfully fulfilled all curriculum benchmarks, practical assessments, and engineering modules for the course:
                </p>

                <h3 className="text-lg font-bold text-slate-900 mt-2 mb-6">
                  "{selectedCert.courseTitle}"
                </h3>

                <div className="pt-6 border-t border-slate-200 flex items-center justify-between text-left text-[11px] text-slate-500">
                  <div>
                    <p className="font-bold text-slate-700">Issue Date:</p>
                    <p>{new Date(selectedCert.issueDate).toLocaleDateString()}</p>
                  </div>
                  <div className="text-center">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">
                      <CheckCircle className="w-3 h-3 text-emerald-600" /> Digitally Verified
                    </span>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-slate-700">Credential ID:</p>
                    <p className="font-mono">{selectedCert.certificateId}</p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3">
                <button
                  onClick={handlePrint}
                  className="px-4 py-2 text-xs font-bold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition flex items-center gap-2 shadow-sm"
                >
                  <Printer className="w-4 h-4" /> Print Certificate
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
