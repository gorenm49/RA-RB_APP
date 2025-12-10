from docx import Document

doc = Document()
doc.add_heading('Test Resume', 0)
doc.add_paragraph('Skills: Python, Java, SQL, React')
doc.add_paragraph('Experience: Software Engineer at Tech Corp')
doc.add_paragraph('Education: BS in Computer Science')
doc.save('test_resume.docx')
print("test_resume.docx created")
