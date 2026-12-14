from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from schemas.schemas import DocumentIngestinError

def ingest_pdf(file_path:str):
    try:
        loader=PyPDFLoader(file_path)
        document=loader.load()
    except Exception as e:
        raise DocumentIngestinError(
            "This pdf file may be corrupt so it can't be read"
        )
    if not document:
        raise DocumentIngestinError("There is no page in this pdf. pdf is empty")
    non_empty_docs=[doc for doc in document if doc.page_content.strip()]
    if not non_empty_docs:
        raise DocumentIngestinError("There is no extractable text in this pdf. May be this is scanned pdf")
    
    return "\n\n".join(doc.page_content for doc in non_empty_docs)


