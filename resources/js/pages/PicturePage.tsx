import { useState, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import Header from '../components/Header.js';
import useAuthGuard from '../hooks/useAuthGuard.js';
import { fetchMyPictureBlob, uploadPicture } from '../api/meApi.js';
import { getErrorMessage } from '../api/clientApi.js';
import '../../css/app.css';

const ALLOWED_EXTENSIONS = new Set(['jpg', 'jpeg', 'png', 'gif', 'webp']);

const getExtension = (filename: string): string =>
  filename.split('.').pop()?.toLowerCase() ?? '';

const PicturePage = () => {
  useAuthGuard();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [currentUrl, setCurrentUrl] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [isLoadingCurrent, setIsLoadingCurrent] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    let objectUrl: string | null = null;

    fetchMyPictureBlob()
      .then((blob) => {
        objectUrl = URL.createObjectURL(blob);
        setCurrentUrl(objectUrl);
      })
      .catch(() => {
        // 404 ou sem foto — trata silenciosamente
        setCurrentUrl(null);
      })
      .finally(() => {
        setIsLoadingCurrent(false);
      });

    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, []);

  useEffect(() => {
    if (!preview) return;
    return () => URL.revokeObjectURL(preview);
  }, [preview]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;

    setFileError(null);
    setSelectedFile(null);
    setIsSuccess(false);

    if (!file) {
      setPreview(null);
      return;
    }

    const ext = getExtension(file.name);
    const isAllowed = ALLOWED_EXTENSIONS.has(ext);

    if (!isAllowed) {
      setFileError(`Extensão ".${ext}" não permitida. Use: jpg, jpeg, png, gif ou webp.`);
      setPreview(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setSelectedFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleUpload = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!selectedFile) return;

    setIsUploading(true);
    setUploadError(null);
    setIsSuccess(false);

    try {
      await uploadPicture(selectedFile);

      if (preview) {
        if (currentUrl) URL.revokeObjectURL(currentUrl);
        setCurrentUrl(preview);
        setPreview(null);
      }

      setSelectedFile(null);
      setIsSuccess(true);

      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (err) {
      setUploadError(getErrorMessage(err));
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <>
      <Header />
      <main className="page">
        <div className="container">
          <h1 className="card__title mt-4">Minha Foto</h1>

          {isLoadingCurrent && (
            <div className="alert alert-loading mt-4" role="status">
              Carregando foto atual…
            </div>
          )}

          {!isLoadingCurrent && (
            <div className="card mt-4">
              <div className="card__header">
                <h2 className="card__title">Foto atual</h2>
              </div>

              {currentUrl
                ? (
                  <img
                    src={currentUrl}
                    alt="Minha foto atual"
                    className="avatar avatar--lg"
                    style={{ display: 'block', marginBottom: '1.25rem' }}
                  />
                )
                : (
                  <p className="text-muted text-sm" style={{ marginBottom: '1.25rem' }}>
                    Nenhuma foto cadastrada ainda.
                  </p>
                )
              }

              {isSuccess && (
                <div className="alert alert-success mb-4" role="status">
                  Foto atualizada com sucesso!
                </div>
              )}

              {uploadError && (
                <div className="alert alert-error mb-4" role="alert">
                  {uploadError}
                </div>
              )}

              <form className="form" onSubmit={handleUpload} noValidate>
                <div className="form__group">
                  <label className="form__label" htmlFor="picture">
                    {currentUrl ? 'Substituir foto' : 'Enviar foto'}
                  </label>
                  <input
                    id="picture"
                    type="file"
                    className="form__input"
                    accept=".jpg,.jpeg,.png,.gif,.webp"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                  />
                  <span className="form__hint">Formatos aceitos: JPG, PNG, GIF, WebP.</span>
                </div>

                {fileError && (
                  <div className="alert alert-error" role="alert">
                    {fileError}
                  </div>
                )}

                {preview && (
                  <div className="form__group">
                    <span className="form__label">Pré-visualização</span>
                    <img
                      src={preview}
                      alt="Pré-visualização do arquivo selecionado"
                      className="avatar avatar--lg"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  className="btn btn--primary"
                  disabled={!selectedFile || isUploading}
                >
                  {isUploading ? 'Enviando…' : 'Enviar foto'}
                </button>
              </form>
            </div>
          )}
        </div>
      </main>
    </>
  );
};

const root = createRoot(document.getElementById('root')!);
root.render(<PicturePage />);
