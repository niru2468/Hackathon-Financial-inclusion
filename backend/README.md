Create a smart AI and LLM based voice and text enabled chat bot which will inform about finance terms like what is investments, what is savings, what is mutual fund. Also this bot should help in creating bank account like it will collect basic information like Full name, Address, Aadhar card, Pan Card and it will store this data in the MySQL database and show this information in the UI. Please share working code of each section.

CrusadersBot101

Get a personalized Financial tip or roadmap

can we use without internet

ALTER TABLE users ADD COLUMN aadhar_image LONGBLOB;

CREATE TABLE users (id INT AUTO_INCREMENT PRIMARY KEY,full_name VARCHAR(100),address VARCHAR(255),aadhar VARCHAR (20),pan VARCHAR(20),aadhar_image LONGBLOB);
